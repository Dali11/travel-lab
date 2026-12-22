"use client";

import { useSite } from "@/components/ui/SiteState";
import type { Estimate } from "@/lib/pricing";

export function EstimateLines({ estimate }: { estimate: Estimate }) {
  const { price } = useSite();
  return (
    <div className="grid gap-4 text-[0.96rem]">
      {(["Stays", "Activities", "Transfers"] as const).map((group) => {
        const lines = estimate.lines.filter((line) => line.group === group);
        if (lines.length === 0) return null;
        return (
          <div key={group}>
            <h4 className="font-semibold">{group}</h4>
            <ul className="mt-1.5 grid gap-1.5">
              {lines.map((line, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span>{line.label}<span className="block text-[0.9rem] text-slate">{line.detail}</span></span>
                  <span className="text-right whitespace-nowrap">{line.amount === null ? <span className="text-slate">In your quote</span> : line.amount === 0 ? "Free" : price(line.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <p className="hint">Not included: international flights, visas, park fees, drinks, tips and insurance.</p>
    </div>
  );
}
