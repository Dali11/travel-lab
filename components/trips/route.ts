import { project } from "@/lib/catalog/geo";
import type { Catalog, Trip } from "@/lib/catalog/types";

export type RoutePoint = { name: string; x: number; y: number; numbers: number[] };
type Point = { x: number; y: number };

/** The places on a trip in map units. A place visited twice is listed once, with both numbers. */
export function routePoints(trip: Trip, destinations: Catalog["destinations"]) {
  const find = (slug: string) => destinations.find((d) => d.slug === slug)!;
  const points: RoutePoint[] = [];
  trip.stops.forEach((stop, i) => {
    const place = find(stop.destination);
    const known = points.find((p) => p.name === place.name);
    if (known) known.numbers.push(i + 1);
    else points.push({ name: place.name, ...project(place.lat, place.lng), numbers: [i + 1] });
  });
  const line = [trip.start, ...trip.stops.map((s) => s.destination), trip.end].map((slug) => project(find(slug).lat, find(slug).lng));
  return { points, line };
}

/** A gently curved flight line, so the way out and the way back do not lie on top of each other. */
export function arc(a: Point, b: Point) {
  const bend = 0.16;
  return `M${a.x} ${a.y}Q${((a.x + b.x) / 2 - (b.y - a.y) * bend).toFixed(1)} ${((a.y + b.y) / 2 + (b.x - a.x) * bend).toFixed(1)} ${b.x} ${b.y}`;
}

export const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
