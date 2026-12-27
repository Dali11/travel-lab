"use client";

import { useState } from "react";
import { useSite } from "@/components/ui/SiteState";
import type { Destination, Stay } from "@/lib/catalog/types";
import { StayRow } from "./StayRow";

const BUDGETS = [150, 350, 500];
export type StayFilter = { place: string; kind: string; budget: string; sort: string };

/** Filters as you choose, and keeps the choice in the address so it can be shared or reloaded. */
export function StayBrowser({ stays, destinations, initial }: { stays: Stay[]; destinations: Destination[]; initial: StayFilter }) {
  const { price } = useSite();
  const [filter, setFilter] = useState(initial);
  const change = (key: keyof StayFilter) => (event: React.ChangeEvent<HTMLSelectElement>) => apply({ ...filter, [key]: event.target.value });
  const apply = (next: StayFilter) => {
    setFilter(next);
    const query = new URLSearchParams(Object.entries(next).filter(([, value]) => value));
    window.history.replaceState(null, "", query.size ? `/stays?${query}` : "/stays");
  };

  const order = destinations.map((d) => d.slug);
  const cost = (s: Stay, missing: number) => s.rate?.low ?? missing;
  const list = stays
    .filter((s) => !filter.place || s.destination === filter.place)
    .filter((s) => !filter.kind || s.kind === filter.kind)
    .filter((s) => !filter.budget || (s.rate !== null && s.rate.low <= Number(filter.budget)))
    .sort((a, b) => filter.sort === "price" ? cost(a, Infinity) - cost(b, Infinity) : filter.sort === "high" ? cost(b, -1) - cost(a, -1) : order.indexOf(a.destination) - order.indexOf(b.destination));
  const place = destinations.find((d) => d.slug === filter.place);
  const filtered = Boolean(filter.place || filter.kind || filter.budget);

  return (
    <>
      <div className="border-y border-line bg-shoal">
        <div className="wrap grid grid-cols-2 gap-3 py-5 sm:py-6 lg:grid-cols-4" role="group" aria-label="Filter stays">
          <label className="field"><span className="label">Where</span>
            <select value={filter.place} onChange={change("place")} className="input"><option value="">All of Malawi</option>{destinations.filter((d) => stays.some((s) => s.destination === d.slug)).map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select>
          </label>
          <label className="field"><span className="label">Type</span>
            <select value={filter.kind} onChange={change("kind")} className="input"><option value="">Any type</option>{[...new Set(stays.map((s) => s.kind))].map((kind) => <option key={kind}>{kind}</option>)}</select>
          </label>
          <label className="field"><span className="label">Price a night</span>
            <select value={filter.budget} onChange={change("budget")} className="input"><option value="">Any price</option>{BUDGETS.map((b) => <option key={b} value={b}>Up to {price(b)}</option>)}</select>
          </label>
          <label className="field"><span className="label">Sort by</span>
            <select value={filter.sort} onChange={change("sort")} className="input"><option value="">Place</option><option value="price">Lowest price</option><option value="high">Highest price</option></select>
          </label>
        </div>
      </div>
      <div className="wrap mt-8 sm:mt-10">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-lg" aria-live="polite">{list.length} {list.length === 1 ? "stay" : "stays"}{place && ` in ${place.name}`}</h2>
          {filtered && <button type="button" className="link" onClick={() => apply({ place: "", kind: "", budget: "", sort: filter.sort })}>Clear filters</button>}
        </div>
        {list.map((stay) => <StayRow key={stay.slug} stay={stay} destinations={destinations} />)}
        {list.length === 0 && <p className="border-t border-line py-8">No stay fits all of that. Raise the price, or choose another place or type.</p>}
      </div>
    </>
  );
}
