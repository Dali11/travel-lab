import { legBetween } from "./catalog/drive";
import type { Catalog, Destination, Gateway, Interest, Stop } from "./catalog/types";
import { rateOn } from "./pricing";

const hoursCache = new Map<string, number>();
function hours(from: string, to: string) {
  const key = `${from}>${to}`;
  let value = hoursCache.get(key);
  if (value === undefined) hoursCache.set(key, (value = legBetween(from, to).hours));
  return value;
}

export function travelHours(start: Gateway, order: string[], end: Gateway): number {
  if (order.length === 0) return 0;
  const points = [start as string, ...order, end as string];
  return points.slice(1).reduce((sum, to, i) => sum + hours(points[i], to), 0);
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}

function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) => combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]));
}

/** Above this many stops, trying every order takes too long in a browser. */
export const MAX_REORDER = 7;

/** The same stops in the order with the least travelling. */
export function shortestOrder(start: Gateway, stops: Stop[], end: Gateway): Stop[] {
  if (stops.length < 2 || stops.length > MAX_REORDER) return stops;
  let best = stops;
  let least = travelHours(start, stops.map((s) => s.destination), end);
  for (const order of permutations(stops)) {
    const total = travelHours(start, order.map((s) => s.destination), end);
    if (total < least - 0.01) [best, least] = [order, total];
  }
  return best;
}

export type Budget = "low" | "middle" | "high";
export type Wish = { nights: number; interests: Interest[]; budget: Budget; month: number | null; start: Gateway; end: Gateway };

/**
 * Proposes a route: which places fit the interests and month, in the order
 * that spends least time travelling, with nights shared out between them.
 */
export function suggestStops(wish: Wish, catalog: Pick<Catalog, "destinations" | "stays" | "activities">): Stop[] {
  const fit = (d: Destination) =>
    d.interests.filter((i) => wish.interests.includes(i)).length * 3 + (wish.month && d.bestMonths.includes(wish.month) ? 1 : 0);
  const matching = catalog.destinations.filter((d) => d.interests.some((i) => wish.interests.includes(i)) && !["lilongwe", "blantyre"].includes(d.slug));
  const pool = matching.sort((a, b) => fit(b) - fit(a)).slice(0, 9);
  const count = Math.min(pool.length, Math.max(1, Math.min(5, Math.round(wish.nights / 2.6))));

  let best: { order: Destination[]; score: number } | null = null;
  for (const group of combinations(pool, count)) {
    const covered = wish.interests.filter((i) => group.some((d) => d.interests.includes(i))).length;
    const value = group.reduce((sum, d) => sum + fit(d), 0) + covered * 5;
    const least = group.reduce((sum, d) => sum + d.suggestedNights[0], 0);
    const rushed = Math.max(0, least - wish.nights) * 4;
    if (best && value - rushed <= best.score) continue;
    for (const order of permutations(group)) {
      const score = value - rushed - travelHours(wish.start, order.map((d) => d.slug), wish.end) * 0.7;
      if (!best || score > best.score) best = { order, score };
    }
  }
  if (!best) return [];

  // Minimum stays first, then one night at a time to whoever has most room.
  const order = best.order;
  const nights = order.map(() => 1);
  let left = wish.nights - nights.length;
  while (left > 0) {
    const need = order.map((d, i) => (nights[i] < d.suggestedNights[0] ? 100 : 0) + d.suggestedNights[1] - nights[i]);
    nights[need.indexOf(Math.max(...need))] += 1;
    left -= 1;
  }

  return order.map((d, i) => {
    const local = catalog.stays.filter((s) => s.destination === d.slug);
    const date = wish.month ? `2000-${String(wish.month).padStart(2, "0")}-01` : "2000-01-01";
    const priced = local.filter((s) => s.rate).sort((a, b) => rateOn(a.rate!, date) - rateOn(b.rate!, date));
    const index = wish.budget === "low" ? 0 : wish.budget === "high" ? priced.length - 1 : Math.floor((priced.length - 1) / 2);
    const activity = catalog.activities.find((a) => a.destinations.includes(d.slug) && a.interests.some((x) => wish.interests.includes(x)));
    return { destination: d.slug, nights: Math.min(14, nights[i]), stay: (priced[index] ?? local[0])?.slug ?? null, activities: activity ? [activity.slug] : [] };
  });
}
