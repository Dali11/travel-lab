"use client";

import { useState } from "react";
import { interestLabels } from "@/lib/catalog/view";
import type { Interest } from "@/lib/catalog/types";
import type { Budget } from "@/lib/suggest";

export function SuggestForm({ replacing, onSuggest, onCancel }: { replacing: boolean; onSuggest: (wish: { nights: number; interests: Interest[]; budget: Budget }) => void; onCancel?: () => void }) {
  const [nights, setNights] = useState(7);
  const [interests, setInterests] = useState<Interest[]>(["lake", "wildlife"]);
  const [budget, setBudget] = useState<Budget>("middle");
  const toggle = (i: Interest) => setInterests((all) => (all.includes(i) ? all.filter((x) => x !== i) : [...all, i]));

  return (
    <form className="rounded-panel bg-shoal p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); if (interests.length) onSuggest({ nights, interests, budget }); }}>
      <h2 className="title-3">Suggest a route for me</h2>
      <fieldset className="mt-5">
        <legend className="label">What do you want from the trip?</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.entries(interestLabels) as [Interest, string][]).map(([id, label]) => (
            <label key={id} className="relative rounded-ctl border-[1.5px] border-[#9a8e77] bg-white px-3.5 py-2.5 font-medium has-checked:border-water has-checked:bg-water has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-water">
              <input type="checkbox" className="absolute inset-0 opacity-0" checked={interests.includes(id)} onChange={() => toggle(id)} />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="field"><span className="label">Nights in Malawi</span>
          <select className="input" value={nights} onChange={(e) => setNights(Number(e.target.value))}>{Array.from({ length: 20 }, (_, i) => i + 2).map((n) => <option key={n}>{n}</option>)}</select>
        </label>
        <label className="field"><span className="label">Rooms</span>
          <select className="input" value={budget} onChange={(e) => setBudget(e.target.value as Budget)}><option value="low">Keep the cost down</option><option value="middle">Comfortable</option><option value="high">The best available</option></select>
        </label>
      </div>
      {interests.length === 0 && <p role="alert" className="error-text mt-4">Pick at least one interest.</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn btn-go" disabled={interests.length === 0}>{replacing ? "Replace my route" : "Suggest a route"}</button>
        {onCancel && <button type="button" className="btn btn-plain" onClick={onCancel}>Keep my route</button>}
      </div>
    </form>
  );
}
