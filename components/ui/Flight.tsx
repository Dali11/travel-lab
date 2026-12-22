"use client";

import { useEffect, useId, useRef } from "react";
import { LOGO_PLANE } from "./logo-paths";

type Point = { x: number; y: number };

/** The logo's plane points this way, in degrees, before it is turned. */
const PLANE_HEADING = -50;

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A route bowed towards the east, over the lake. */
export function flightPath(from: Point, to: Point): string {
  const dx = to.x - from.x, dy = to.y - from.y;
  const side = dy > 0 ? 1 : -1;
  return `M${from.x} ${from.y}Q${(from.x + to.x) / 2 + dy * 0.28 * side} ${(from.y + to.y) / 2 - dx * 0.28 * side} ${to.x} ${to.y}`;
}

/**
 * The plane from the logo flying between two places, in map coordinates. Give it
 * a new key to fly again. With reduced motion it is simply at its destination.
 */
export function Flight({ from, to, duration = 1900, delay = 0, unit = 1, size = 1, trail = "#2a241a", plane = "#1d6a94", onArrive }: { from: Point; to: Point; duration?: number; delay?: number; /** Drawing scale, for maps of a larger area. */ unit?: number; size?: number; trail?: string; plane?: string; onArrive?: () => void }) {
  const line = useRef<SVGPathElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  const craft = useRef<SVGGElement>(null);
  const arrived = useRef(onArrive);
  const mask = useId();

  const d = flightPath(from, to);

  useEffect(() => { arrived.current = onArrive; });

  useEffect(() => {
    const path = line.current;
    if (!path) return;
    const length = path.getTotalLength();
    const place = (t: number) => {
      const at = path.getPointAtLength(length * t);
      const behind = path.getPointAtLength(Math.max(0, length * t - 2 * unit)), ahead = path.getPointAtLength(Math.min(length, length * t + 2 * unit));
      const heading = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      // Larger mid-flight, as if closer to the viewer.
      const scale = (0.25 + 0.13 * Math.sin(Math.PI * t)) * unit * size;
      craft.current?.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${heading - PLANE_HEADING}) scale(${scale}) translate(-385 -130)`);
      reveal.current?.setAttribute("stroke-dashoffset", String(1 - t));
    };
    if (reducedMotion()) {
      place(1);
      arrived.current?.();
      return;
    }
    let frame = 0, start = 0;
    const step = (now: number) => {
      start ||= now + delay;
      const t = Math.min(1, Math.max(0, now - start) / duration);
      place(t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (t < 1) frame = requestAnimationFrame(step);
      else arrived.current?.();
    };
    place(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [d, duration, delay, unit, size]);

  return (
    <g pointerEvents="none" aria-hidden="true">
      <mask id={mask} maskUnits="userSpaceOnUse" x={-300 * unit} y={-300 * unit} width={1000 * unit} height={1200 * unit}>
        <path ref={reveal} d={d} fill="none" stroke="#fff" strokeWidth={10 * unit} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
      </mask>
      <path ref={line} d={d} mask={`url(#${mask})`} fill="none" stroke={trail} strokeWidth={3 * unit} strokeLinecap="round" strokeDasharray={`1 ${8 * unit}`} />
      <g ref={craft} transform={`translate(${from.x} ${from.y}) scale(0)`}>
        <path d={LOGO_PLANE} fill={plane} stroke="#fff" strokeWidth="22" strokeLinejoin="round" paintOrder="stroke" />
      </g>
    </g>
  );
}
