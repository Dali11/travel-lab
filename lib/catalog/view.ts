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
