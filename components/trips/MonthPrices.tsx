"use client";

import { Price } from "@/components/ui/SiteState";
import { formatDate, monthOf, MONTHS, today } from "@/lib/dates";
import { draftFromTrip, emptyDraft } from "@/lib/draft";
import { estimate } from "@/lib/pricing";
import type { Catalog, Trip } from "@/lib/catalog/types";
import { useTripParty } from "./TripParty";

/** What the trip costs in each month, beside how the weather suits it. Choosing one sets the start date. */
export function MonthPrices({ trip, catalog }: { trip: Trip; catalog: Pick<Catalog, "stays" | "activities" | "destinations" | "rates"> }) {
  const [party, setParty] = useTripParty();
  const now = today();
  const places = trip.stops.map((s) => catalog.destinations.find((d) => d.slug === s.destination)!);
  const months = MONTHS.map((name, i) => {
    const day = `-${String(i + 1).padStart(2, "0")}-10`;
    const year = Number(now.slice(0, 4));
    const startDate = `${year}${day}` > now ? `${year}${day}` : `${year + 1}${day}`;
    return { name, startDate, dry: places.every((p) => p.bestMonths.includes(i + 1)), perPerson: estimate(draftFromTrip(trip, { ...emptyDraft, ...party, startDate }), catalog).perPerson };
  }).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const chosen = party.startDate ? monthOf(party.startDate) : null;

  return (
    <section aria-labelledby="months">
      <h2 id="months" className="title-2">Price by month</h2>
      <p className="mt-3 max-w-[60ch]">Per person for {party.adults + party.children} {party.adults + party.children === 1 ? "person" : "people"}. Blue months suit every stop on this route. Choose one to set your dates.</p>
      <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {months.map((m) => {
          const on = chosen === monthOf(m.startDate);
          return (
            <li key={m.name}>
              <button type="button" aria-pressed={on} onClick={() => setParty({ ...party, startDate: m.startDate })}
                className={`w-full rounded-ctl px-3 py-2.5 text-left transition-colors ${on ? "bg-water text-white" : m.dry ? "bg-[#cfe6f3] hover:bg-sky" : "bg-[#f1eee6] hover:bg-line"}`}>
                <span className="block text-[0.94rem]">{m.name} {m.startDate.slice(0, 4)}<span className="sr-only">{m.dry ? ", best weather" : ""}</span></span>
                <span className="block font-bold"><Price usd={m.perPerson} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="hint mt-3" role="status">{party.startDate && `Start date set to ${formatDate(party.startDate)}. Change the day in the price box.`}</p>
    </section>
  );
}
