"use client";

import { useState } from "react";
import { LOGO_PLANE } from "@/components/ui/logo-paths";
import { AFRICA_PATH, LAND_PATH, project } from "@/lib/catalog/geo";
import { HUBS, LILONGWE } from "@/lib/travel-facts";
import { arc } from "@/components/trips/route";

const home = project(LILONGWE.lat, LILONGWE.lng);

/** The three ways into Lilongwe on a map of Africa. Choosing a city flies the plane from there. */
export function FlightsIn({ className = "" }: { className?: string }) {
  const [at, setAt] = useState(0);
  return (
    <div className={`on-dark flex flex-col text-white ${className}`}>
      <div className="flights-map relative -mx-5 min-h-[330px] flex-1 overflow-hidden md:-mx-8 md:min-h-[400px]">
        <svg viewBox="-1750 -2500 3900 4850" className="absolute inset-0 size-full overflow-visible" role="img" aria-label="Map of Africa with flights from Addis Ababa, Nairobi and Johannesburg to Lilongwe">
          <path d={AFRICA_PATH} fill="#1b4c68" stroke="#3b7596" strokeWidth="14" />
          <path d={LAND_PATH} fill="#5da8d2" />
          {HUBS.map((hub, i) => {
            const p = project(hub.lat, hub.lng), on = i === at;
            const line = arc(p, home);
            return (
              <g key={hub.city} className="cursor-pointer" onClick={() => setAt(i)}>
                <path d={line} fill="none" stroke="#fff" strokeOpacity={on ? 1 : 0.55} strokeWidth={on ? 26 : 20} strokeLinecap="round" strokeDasharray={on ? undefined : "1 70"} />
                <circle cx={p.x} cy={p.y} r="200" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={on ? 62 : 46} fill="#fff" />
                <text x={p.x + (hub.side === "left" ? -115 : 115)} y={p.y + 60} textAnchor={hub.side === "left" ? "end" : "start"} fontSize="200" fontWeight={on ? 700 : 500} fill="#fff">{hub.city}</text>
                {on && (
                  <g className="motion-reduce:hidden">
                    <animateMotion key={at} dur="3.6s" repeatCount="indefinite" rotate="auto" path={line} calcMode="spline" keyPoints="0;1;1" keyTimes="0;0.75;1" keySplines="0.45 0 0.4 1;0 0 1 1" />
                    <path d={LOGO_PLANE} transform="scale(1.75) rotate(50) translate(-378 -139)" fill="#fff" stroke="#0c2b3e" strokeWidth="14" paintOrder="stroke" />
                  </g>
                )}
              </g>
            );
          })}
          <circle cx={home.x} cy={home.y} r="80" fill="#5da8d2" stroke="#fff" strokeWidth="28" />
          <text x={home.x + 150} y={home.y + 75} fontSize="215" fontWeight="700" fill="#fff">Lilongwe</text>
        </svg>
      </div>
      <div className="relative mt-4 grid grid-cols-[1fr_0.85fr_1.25fr] gap-2" role="group" aria-label="Fly in through">
        {HUBS.map((hub, i) => (
          <button key={hub.city} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={`min-h-12 rounded-ctl px-1 py-2 text-[0.9rem] leading-tight font-semibold transition-colors ${i === at ? "bg-white text-ink" : "bg-white/12 hover:bg-white/22"}`}>{hub.city}</button>
        ))}
      </div>
      <p className="relative mt-4 min-h-[3.2em]" aria-live="polite">Fly from {HUBS[at].city} to Lilongwe with {HUBS[at].airline}, in {HUBS[at].time}.</p>
    </div>
  );
}
