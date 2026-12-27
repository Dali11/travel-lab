"use client";

import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { MONTHS } from "@/lib/dates";
import { SEASONS, seasonOf } from "@/lib/travel-facts";

/** The year as a band of three seasons. Choosing a month says what it is like. */
export function SeasonPicker({ month }: { /** The month shown first, 1 to 12. */ month: number }) {
  const [at, setAt] = useState(month);
  const season = seasonOf(at);
  return (
    <div>
      <div className="relative aspect-[5/2] overflow-hidden rounded-ctl bg-shoal">
        {SEASONS.map((s) => <div key={s.name} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${s === season ? "opacity-100" : "opacity-0"}`}><Photo id={s.photo} sizes="(min-width: 1024px) 640px, 100vw" decorative /></div>)}
      </div>
      <div className="mt-4 grid grid-cols-6 gap-[3px] sm:grid-cols-12" role="group" aria-label="Month">
        {MONTHS.map((name, i) => {
          const own = seasonOf(i + 1), on = at === i + 1;
          return <button key={name} type="button" aria-pressed={on} onClick={() => setAt(i + 1)} className="min-h-11 rounded-[4px] text-[0.92rem] font-semibold transition-colors" style={{ background: on ? own.strong : own.tint, color: on ? "#fff" : "#2a241a" }}>{name}</button>;
        })}
      </div>
      <div className="mt-5 min-h-[11em] sm:min-h-[8em]" aria-live="polite">
        <p className="display text-[1.6rem]" style={{ color: season.strong }}>{season.title}</p>
        <p className="mt-0.5 text-[0.96rem] font-semibold">{season.name}</p>
        <p className="mt-2 max-w-[56ch]">{season.text} {season.note}</p>
      </div>
    </div>
  );
}
