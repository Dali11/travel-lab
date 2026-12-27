"use client";

import { useEffect, useRef, useState } from "react";
import { SatelliteGround } from "@/components/ui/SatelliteGround";
import { LOGO_PLANE } from "@/components/ui/logo-paths";
import { arc, same, type RoutePoint } from "./route";

type Point = { x: number; y: number };
const FLIGHT_MS = 1500;

/**
 * The day-by-day list beside a map that follows along: as each stop is read, a
 * plane flies there. The list items are the children, each marked `data-stop`.
 * On phones the map stays at the top of the screen while the days scroll by.
 */
export function FollowRoute({ stops, points, line, children }: { stops: string[]; points: RoutePoint[]; line: Point[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<SVGAnimateMotionElement>(null);
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState(0);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    let now = 0, landing: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.find((e) => e.isIntersecting);
      const to = seen ? Number((seen.target as HTMLElement).dataset.stop) : now;
      if (to === now) return;
      setFrom(now);
      setAt(to);
      now = to;
      clearTimeout(landing);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setFlying(true);
      landing = setTimeout(() => setFlying(false), FLIGHT_MS);
    }, { rootMargin: "-52% 0px -47% 0px" });
    root.current?.querySelectorAll("[data-stop]").forEach((item) => observer.observe(item));
    return () => { observer.disconnect(); clearTimeout(landing); };
  }, []);

  // Start the plane from the beginning of its new line.
  useEffect(() => { if (flying) motion.current?.beginElement(); }, [flying, at]);

  // line[0] is the airport the trip starts from, so stop i is line[i + 1].
  const spot = (i: number) => line[i + 1];
  const legs = line.slice(1).map((to, i) => ({ a: line[i], b: to, done: i <= at })).filter(({ a, b }) => !same(a, b));
  const longest = Math.max(...legs.map(({ a, b }) => Math.hypot(b.x - a.x, b.y - a.y)), 0);
  const size = Math.min(460, Math.max(300, longest * 1.9));
  const px = size / 420;
  // Look at the stop, leaning towards where the trip goes next.
  const next = line[at + 2] ?? spot(at);
  const centre = { x: spot(at).x * 0.65 + next.x * 0.35, y: spot(at).y * 0.65 + next.y * 0.35 };

  return (
    <div ref={root} className="mt-6 grid md:grid-cols-[minmax(0,1fr)_270px] md:gap-10">
      <div className="sticky top-[68px] z-10 -mx-5 h-[170px] overflow-hidden bg-deep md:top-24 md:order-2 md:mx-0 md:h-[min(560px,calc(100svh-130px))] md:rounded-panel" aria-hidden="true">
        <svg viewBox={`0 0 ${size} ${size}`} preserveAspectRatio="xMidYMid slice" className="size-full">
          <g className="route-ground" style={{ transform: `translate(${size / 2 - centre.x}px, ${size / 2 - centre.y}px)` }}>
            <SatelliteGround />
            {legs.map(({ a, b, done }, i) => <path key={i} d={arc(a, b)} fill="none" stroke="#fff" strokeOpacity={done ? 1 : 0.75} strokeWidth={(done ? 2.6 : 2) * px} strokeLinecap="round" strokeDasharray={done ? undefined : `${0.5 * px} ${6 * px}`} />)}
            {points.map((p) => {
              const here = p.numbers.includes(at + 1);
              const r = (here ? 14 : 10.5) * px;
              return (
                <g key={p.name}>
                  {here && !flying && <circle key={at} className="ping" cx={p.x} cy={p.y} r={28 * px} fill="none" stroke="#fff" strokeWidth={2 * px} />}
                  <circle cx={p.x} cy={p.y} r={r} fill={here ? "#5da8d2" : "#fff"} stroke={here ? "#fff" : "#0c2b3e"} strokeWidth={(here ? 2.5 : 1) * px} />
                  <text x={p.x} y={p.y + r * 0.37} textAnchor="middle" fontSize={r * (p.numbers.length > 1 ? 0.85 : 1.1)} fontWeight="750" fill="#0c2b3e">{p.numbers.join(",")}</text>
                </g>
              );
            })}
            <g opacity={flying ? 1 : 0}>
              <animateMotion ref={motion} dur={`${FLIGHT_MS}ms`} begin="indefinite" fill="freeze" rotate="auto" path={arc(spot(from), spot(at))} calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.25 1" />
              {/* The logo's plane points up and right; turned to face along the line. */}
              <path d={LOGO_PLANE} transform={`scale(${(40 / 256) * px}) rotate(50) translate(-378 -139)`} fill="#fff" stroke="#0c2b3e" strokeWidth="10" paintOrder="stroke" />
            </g>
          </g>
        </svg>
        <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-deep/90 to-transparent px-5 pt-10 pb-3 text-white md:px-4"><span className="block text-[0.86rem] text-white/85">Stop {at + 1} of {stops.length}</span><span className="block leading-tight font-semibold">{stops[at]}</span></p>
      </div>
      <div className="max-md:mt-8 md:order-1">{children}</div>
    </div>
  );
}
