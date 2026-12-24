import { draftFromTrip, emptyDraft } from "../draft";
import { estimate, nightsOf } from "../pricing";
import type { Catalog, Interest, Trip } from "./types";

export const interestLabels: Record<Interest, string> = {
  lake: "Lake and islands",
  wildlife: "Safari",
  hiking: "Walking and mountains",
  culture: "Culture and history",
  tea: "Tea country",
  honeymoon: "Honeymoon",
  family: "With children",
};

export type Party = { startDate?: string; adults?: number; children?: number };

/** Price a ready-made trip for a party, or for two adults at the lower rate. */
export const priceTrip = (trip: Trip, catalog: Catalog, party: Party = {}) =>
  estimate(draftFromTrip(trip, { ...emptyDraft, startDate: party.startDate ?? "", adults: party.adults ?? 2, children: party.children ?? 0 }), catalog);

/** "Lilongwe, Liwonde, Cape Maclear", each name once. */
export const tripRoute = (trip: Trip, catalog: Catalog) =>
  [...new Set(trip.stops.map((s) => catalog.destinations.find((d) => d.slug === s.destination)?.name ?? s.destination))];

export function findTrips(catalog: Catalog, filter: { to?: string; interest?: string; nights?: number }): Trip[] {
  return catalog.trips
    .filter((t) => !filter.to || t.stops.some((s) => s.destination === filter.to))
    .filter((t) => !filter.interest || (t.interests as string[]).includes(filter.interest))
    .sort((a, b) => (filter.nights ? Math.abs(nightsOf(a) - filter.nights) - Math.abs(nightsOf(b) - filter.nights) : 0));
}

/** A trip in the shape the map tour needs. Stops at the same place are joined. */
export function tourOf(catalog: Pick<Catalog, "trips">, slug = "malawi-in-two-weeks") {
  const trip = catalog.trips.find((t) => t.slug === slug) ?? catalog.trips[0];
  return { slug: trip.slug, name: trip.name, stops: [...new Set(trip.stops.map((s) => s.destination))] };
}

/** One real trip, priced, for acting out how booking works. */
export function exampleTrip(catalog: Catalog, slug = "lake-and-safari") {
  const trip = catalog.trips.find((t) => t.slug === slug) ?? catalog.trips[0];
  const price = priceTrip(trip, catalog);
  const groups = (["Stays", "Activities", "Transfers"] as const)
    .map((label) => ({ label, amount: price.lines.filter((l) => l.group === label).reduce((sum, l) => sum + (l.amount ?? 0), 0) }))
    .filter((g) => g.amount > 0);
  return { name: trip.name, places: tripRoute(trip, catalog).slice(0, 4), groups, total: price.total, people: 2, nights: price.nights };
}
