"use client";

import { useState } from "react";
import { VISA_BEFORE_TRAVEL, VISA_ON_ARRIVAL } from "@/lib/travel-facts";

/** Says where a passport gets its visa. Only for countries a source names; the rest go to the portal. */
export function VisaCheck() {
  const [country, setCountry] = useState("");
  const rule = VISA_ON_ARRIVAL.includes(country) ? "arrival" : VISA_BEFORE_TRAVEL.includes(country) ? "before" : country ? "other" : null;
  const portal = <a className="link" href="https://evisa.gov.mw/">evisa.gov.mw</a>;
  return (
    <div>
      <label className="field">
        <span className="label">Your passport</span>
        <select className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">Choose a country</option>
          {[...VISA_ON_ARRIVAL, ...VISA_BEFORE_TRAVEL].sort().map((c) => <option key={c}>{c}</option>)}
          <option>Another country</option>
        </select>
      </label>
      <div className="mt-4 min-h-[8.5em]" aria-live="polite">
        {rule === null && <p>Most visitors need a visa. Many can get one on arrival, and others must have it before they travel.</p>}
        {rule === "arrival" && <div className="arrive"><p className="text-lg font-bold text-reef">Online, or when you land</p><p className="mt-1.5">You need a visa. Apply at {portal} before you go, or buy it at the airport with US dollars in cash.</p></div>}
        {rule === "before" && <div className="arrive"><p className="text-lg font-bold text-alert">Before you travel</p><p className="mt-1.5">You need a visa or approval before you leave home. Apply at {portal}, and wait for the answer before you pay for flights.</p></div>}
        {rule === "other" && <div className="arrive"><p className="text-lg font-bold">Check with the official portal</p><p className="mt-1.5">Look up your country at {portal} before you book flights, or ask us and we will help you.</p></div>}
      </div>
    </div>
  );
}
