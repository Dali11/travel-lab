import { isDate, today } from "./dates";
import type { Catalog, Draft, Gateway, Stop, Trip } from "./catalog/types";

export const MAX_PARTY = 20;
export const MAX_NIGHTS = 45;
export const MAX_STOPS = 12;

export const emptyDraft: Draft = {
  startDate: "", adults: 2, children: 0, start: "lilongwe", end: "lilongwe", stops: [], from: null,
};

export const draftFromTrip = (trip: Trip, base: Draft = emptyDraft): Draft => ({
  ...base,
  start: trip.start,
  end: trip.end,
  stops: trip.stops.map((s) => ({ ...s, activities: [...s.activities] })),
  from: trip.slug,
});

const clamp = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Number(value);
  return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const gateway = (value: unknown): Gateway => (value === "blantyre" ? "blantyre" : "lilongwe");

/**
 * Turn anything (saved browser data, a shared link, a request body) into a
 * draft that only refers to things that exist. Returns null if it is not one.
 */
export function parseDraft(input: unknown, catalog: Pick<Catalog, "destinations" | "stays" | "activities">): Draft | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  if (!Array.isArray(raw.stops)) return null;

  const stops: Stop[] = [];
  for (const item of raw.stops.slice(0, MAX_STOPS)) {
    if (!item || typeof item !== "object") continue;
    const s = item as Record<string, unknown>;
    const destination = catalog.destinations.find((d) => d.slug === s.destination);
    if (!destination) continue;
    const stay = catalog.stays.find((x) => x.slug === s.stay && x.destination === destination.slug);
    const wanted = Array.isArray(s.activities) ? s.activities : [];
    stops.push({
      destination: destination.slug,
      nights: clamp(s.nights, 1, 14, 1),
      stay: stay?.slug ?? null,
      activities: catalog.activities
        .filter((a) => wanted.includes(a.slug) && a.destinations.includes(destination.slug))
        .map((a) => a.slug),
    });
  }

  const date = typeof raw.startDate === "string" && isDate(raw.startDate) && raw.startDate >= today() ? raw.startDate : "";
  const adults = clamp(raw.adults, 1, MAX_PARTY, 2);
  return {
    startDate: date,
    adults,
    children: clamp(raw.children, 0, MAX_PARTY - adults, 0),
    start: gateway(raw.start),
    end: gateway(raw.end),
    stops,
    from: typeof raw.from === "string" ? raw.from.slice(0, 80) : null,
  };
}

/** Compact form for a link: ?t=<base64url JSON>. */
export function encodeDraft(draft: Draft): string {
  const compact = [
    draft.startDate, draft.adults, draft.children, draft.start, draft.end, draft.from,
    draft.stops.map((s) => [s.destination, s.nights, s.stay, s.activities]),
  ];
  return btoa(JSON.stringify(compact)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDraft(text: string): unknown {
  try {
    const [startDate, adults, children, start, end, from, stops] = JSON.parse(atob(text.replace(/-/g, "+").replace(/_/g, "/")));
    return {
      startDate, adults, children, start, end, from,
      stops: stops.map(([destination, nights, stay, activities]: unknown[]) => ({ destination, nights, stay, activities })),
    };
  } catch {
    return null;
  }
}
