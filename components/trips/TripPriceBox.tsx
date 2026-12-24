"use client";

import { useState } from "react";
import { EstimateLines } from "@/components/booking/EstimateLines";
import { Price } from "@/components/ui/SiteState";
import { formatDate, isDate, today } from "@/lib/dates";
import { draftFromTrip, emptyDraft, MAX_PARTY } from "@/lib/draft";
import { estimate } from "@/lib/pricing";
import type { Catalog, Trip } from "@/lib/catalog/types";
import { StartTrip } from "./StartTrip";

export function TripPriceBox({ trip, catalog, initial }: { trip: Trip; catalog: Pick<Catalog, "stays" | "activities" | "destinations" | "rates">; initial: { startDate: string; adults: number; children: number } }) {
  const [party, setParty] = useState(initial);
  const price = estimate(draftFromTrip(trip, { ...emptyDraft, ...party }), catalog);
  const count = (key: "adults" | "children", min: number, max: number) => (
    <select className="input" value={party[key]} onChange={(e) => setParty({ ...party, [key]: Number(e.target.value) })}>
      {Array.from({ length: max - min + 1 }, (_, i) => <option key={i}>{min + i}</option>)}
    </select>
  );
  return (
    <section aria-label="Price and booking" className="panel p-5 sm:p-6">
      <p className="text-slate">Estimate for {party.adults + party.children} {party.adults + party.children === 1 ? "person" : "people"}</p>
      <p className="text-[2rem] leading-tight font-bold [font-stretch:110%]" aria-live="polite"><Price usd={price.total} /></p>
      <p className="text-slate"><Price usd={price.perPerson} /> per person{price.unpriced > 0 && `, plus ${price.unpriced} ${price.unpriced === 1 ? "item" : "items"} priced in your quote`}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="field col-span-2">
          <span className="label">Start date</span>
          <input type="date" className="input" min={today()} value={party.startDate} suppressHydrationWarning onChange={(e) => setParty({ ...party, startDate: isDate(e.target.value) ? e.target.value : "" })} />
        </label>
        <label className="field"><span className="label">Adults</span>{count("adults", 1, MAX_PARTY - 10)}</label>
        <label className="field"><span className="label">Children</span>{count("children", 0, 10)}</label>
      </div>
      <p className="hint mt-3">{price.endDate ? `Ends ${formatDate(price.endDate)}.` : "Some lodges charge more from July to November. Pick a date to see your price."}</p>
      <div className="mt-5"><StartTrip trip={trip} party={party} /></div>
      <details className="mt-5 border-t border-line pt-4">
        <summary className="font-semibold">What makes up this price</summary>
        <div className="mt-3"><EstimateLines estimate={price} /></div>
      </details>
    </section>
  );
}
