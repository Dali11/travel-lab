"use client";

import { useSite } from "@/components/ui/SiteState";
import { formatDate, monthOf } from "@/lib/dates";
import { rateOn } from "@/lib/pricing";
import type { Catalog, Stop } from "@/lib/catalog/types";

type Props = {
  stop: Stop;
  index: number;
  count: number;
  /** Arrival date, if the trip has a start date. */
  arrives: string | null;
  catalog: Catalog;
  onChange: (stop: Stop) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
};

export function StopCard({ stop, index, count, arrives, catalog, onChange, onMove, onRemove }: Props) {
  const { price } = useSite();
  const place = catalog.destinations.find((d) => d.slug === stop.destination)!;
  const stays = catalog.stays.filter((s) => s.destination === stop.destination);
  const activities = catalog.activities.filter((a) => a.destinations.includes(stop.destination));
  const stay = stays.find((s) => s.slug === stop.stay);
  const wrongSeason = arrives && !place.bestMonths.includes(monthOf(arrives));
  const icon = "grid size-10 place-items-center rounded-ctl hover:bg-shoal disabled:opacity-30";

  return (
    <li className="panel p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-cichlid font-bold" aria-hidden="true">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[1.3rem]">{place.name}</h3>
          {arrives && <p className="text-[0.96rem] text-slate">Arrive {formatDate(arrives, false)}</p>}
        </div>
        <div className="-mt-1 -mr-1 flex">
          <button type="button" className={icon} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${place.name} earlier`}><Arrow /></button>
          <button type="button" className={icon} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${place.name} later`}><Arrow down /></button>
          <button type="button" className={icon} onClick={onRemove} aria-label={`Remove ${place.name}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m2.5 2.5 11 11m0-11-11 11" /></svg>
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr]">
        <div role="group" aria-label={`Nights in ${place.name}`}>
          <span className="label">Nights</span>
          <div className="inline-flex h-12 items-center rounded-ctl border-[1.5px] border-[#8fa6b1]">
            <button type="button" className="h-full w-11 text-xl hover:bg-shoal disabled:opacity-30" disabled={stop.nights <= 1} onClick={() => onChange({ ...stop, nights: stop.nights - 1 })} aria-label="One night fewer">−</button>
            <span className="w-8 text-center font-bold" aria-live="polite">{stop.nights}</span>
            <button type="button" className="h-full w-11 text-xl hover:bg-shoal disabled:opacity-30" disabled={stop.nights >= 14} onClick={() => onChange({ ...stop, nights: stop.nights + 1 })} aria-label="One night more">+</button>
          </div>
        </div>
        <label className="field min-w-0">
          <span className="label">Where to stay</span>
          <select className="input" value={stop.stay ?? ""} onChange={(e) => onChange({ ...stop, stay: e.target.value || null })}>
            <option value="">Suggest one in my quote</option>
            {stays.map((s) => <option key={s.slug} value={s.slug}>{s.name}, {s.rate ? `${price(arrives ? rateOn(s.rate, arrives) : s.rate.low)} per adult` : "priced in your quote"}</option>)}
          </select>
        </label>
      </div>
      {stay && <p className="mt-2 text-[0.96rem] text-slate">{stay.summary} <a className="link" href={`/stays/${stay.slug}`}>Details</a></p>}

      {activities.length > 0 && (
        <fieldset className="mt-4">
          <legend className="label">Things to do</legend>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {activities.map((a) => (
              <label key={a.slug} className="flex items-start gap-3 py-1.5">
                <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--color-water)]" checked={stop.activities.includes(a.slug)}
                  onChange={(e) => onChange({ ...stop, activities: e.target.checked ? [...stop.activities, a.slug] : stop.activities.filter((x) => x !== a.slug) })} />
                <span>{a.name}<span className="block text-[0.9rem] text-slate">{a.price === null ? "Priced in your quote" : `${price(a.price)} each`}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {wrongSeason && <p className="mt-3 rounded-ctl bg-shoal px-4 py-3 text-[0.96rem]">This is outside the best months for {place.name}. It can still work, and <a className="link" href={`/destinations/${place.slug}`}>its page</a> explains what changes.</p>}
    </li>
  );
}

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={down ? "rotate-180" : ""}><path d="M8 14V2.5M3 7.5l5-5 5 5" /></svg>;
}
