import { addDays, isDate, monthOf } from "./dates";
import { routeLegs } from "./catalog/drive";
import type { Activity, Catalog, Draft, Rate, Rates, Stay } from "./catalog/types";

/**
 * The estimate. Runs in the browser while a trip is being built and again on
 * the server when it is sent, so a submitted total is never trusted.
 */
export type EstimateLine = {
  group: "Stays" | "Activities" | "Transfers";
  label: string;
  detail: string;
  /** Null when the item is priced in the quote. */
  amount: number | null;
};

export type Estimate = {
  lines: EstimateLine[];
  total: number;
  perPerson: number;
  nights: number;
  endDate: string | null;
  /** How many items the total leaves out. */
  unpriced: number;
};

/** Seats per vehicle, after luggage. */
const SEATS = 6;

export const isHighSeason = (date: string) => {
  const month = monthOf(date);
  return month >= 7 && month <= 11;
};

export const rateOn = (rate: Rate, date: string) => (isHighSeason(date) ? rate.high : rate.low);

export const nightsOf = (draft: Pick<Draft, "stops">) => draft.stops.reduce((sum, s) => sum + s.nights, 0);

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function estimate(
  draft: Draft,
  catalog: { stays: Stay[]; activities: Activity[]; destinations: Catalog["destinations"]; rates: Catalog["rates"] },
): Estimate {
  const { rates } = catalog;
  const party = draft.adults + draft.children;
  const shares = draft.adults + draft.children * rates.childShare;
  const start = isDate(draft.startDate) ? draft.startDate : null;
  const lines: EstimateLine[] = [];
  let nightIndex = 0;

  for (const stop of draft.stops) {
    const stay = catalog.stays.find((s) => s.slug === stop.stay);
    const place = catalog.destinations.find((d) => d.slug === stop.destination)?.name ?? stop.destination;
    let amount: number | null = null;
    if (stay?.rate) {
      amount = 0;
      for (let n = 0; n < stop.nights; n++) {
        const nightly = start ? rateOn(stay.rate, addDays(start, nightIndex + n)) : stay.rate.low;
        amount += nightly * shares;
      }
    }
    lines.push({
      group: "Stays",
      label: stay?.name ?? `A place to stay in ${place}`,
      detail: plural(stop.nights, "night"),
      amount: amount === null ? null : Math.round(amount),
    });
    nightIndex += stop.nights;

    for (const slug of stop.activities) {
      const activity = catalog.activities.find((a) => a.slug === slug);
      if (!activity) continue;
      lines.push({
        group: "Activities",
        label: activity.name,
        detail: plural(party, "person", "people"),
        amount: activity.price === null ? null : activity.price * party,
      });
    }
  }

  const legs = routeLegs(draft.start, draft.stops, draft.end);
  const road = legs.reduce((sum, leg) => sum + leg.road, 0);
  const flights = legs.filter((leg) => leg.air > 0).length;
  const boats = legs.filter((leg) => leg.boat > 0).length;
  if (road > 0) {
    const vehicles = Math.ceil(party / SEATS);
    lines.push({
      group: "Transfers",
      label: "Private vehicle and driver",
      detail: `about ${Math.round(road)} hours of driving${vehicles > 1 ? `, ${vehicles} vehicles` : ""}`,
      amount: Math.round(road * rates.transferPerHour * vehicles),
    });
  }
  if (flights) {
    lines.push({ group: "Transfers", label: "Light aircraft to and from Likoma", detail: `${plural(flights, "flight")}, ${plural(party, "person", "people")}`, amount: flights * rates.likomaFlight * party });
  }
  if (boats) {
    lines.push({ group: "Transfers", label: "Boat to or from Likoma", detail: `${plural(boats, "crossing")}, ${plural(party, "person", "people")}`, amount: boats * rates.likomaBoat * party });
  }

  const total = lines.reduce((sum, line) => sum + (line.amount ?? 0), 0);
  const nights = nightsOf(draft);
  return {
    lines,
    total,
    perPerson: party ? Math.round(total / party) : 0,
    nights,
    endDate: start && nights ? addDays(start, nights) : null,
    unpriced: lines.filter((line) => line.amount === null).length,
  };
}

export const currencies = {
  USD: { label: "US dollars", symbol: "$", rate: null, round: 1 },
  EUR: { label: "Euros", symbol: "€", rate: "eurPerUsd", round: 5 },
  GBP: { label: "British pounds", symbol: "£", rate: "gbpPerUsd", round: 5 },
  ZAR: { label: "South African rand", symbol: "R ", rate: "zarPerUsd", round: 50 },
  MWK: { label: "Malawian kwacha", symbol: "MK ", rate: "mwkPerUsd", round: 1000 },
} as const satisfies Record<string, { label: string; symbol: string; rate: keyof Rates | null; round: number }>;

export type Currency = keyof typeof currencies;

export const isCurrency = (value: unknown): value is Currency => typeof value === "string" && Object.hasOwn(currencies, value);

/** Other currencies are converted from dollars and rounded, as a guide. */
export function money(usd: number, currency: Currency = "USD", rates?: Rates): string {
  const { symbol, rate, round } = currencies[currency];
  if (!rate || !rates) return `$${Math.round(usd).toLocaleString("en-US")}`;
  return `${symbol}${(Math.round((usd * rates[rate]) / round) * round).toLocaleString("en-GB")}`;
}
