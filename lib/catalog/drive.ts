import type { Gateway } from "./types";

/**
 * Road network between bases, in hours of realistic daytime driving.
 *
 * Lilongwe-Cape Maclear, Liwonde-Cape Maclear, Mulanje-Liwonde and
 * Lilongwe-Blantyre follow published figures; the rest are planning estimates.
 * They are shown to visitors as approximate.
 */
type Mode = "road" | "air" | "boat";
export type Leg = { from: string; to: string; road: number; air: number; boat: number; hours: number };

const edges: [string, string, number, Mode][] = [
  ["lilongwe", "salima", 1.75, "road"],
  ["lilongwe", "dedza", 1.25, "road"],
  ["lilongwe", "cape-maclear", 3.75, "road"],
  ["lilongwe", "liwonde", 4, "road"],
  ["lilongwe", "blantyre", 4.75, "road"],
  ["lilongwe", "nkhata-bay", 5.5, "road"],
  ["lilongwe", "nkhotakota", 3, "road"],
  ["salima", "nkhotakota", 1.75, "road"],
  ["salima", "cape-maclear", 3, "road"],
  ["nkhotakota", "nkhata-bay", 3.5, "road"],
  ["nkhata-bay", "livingstonia", 4, "road"],
  ["livingstonia", "nyika", 4.5, "road"],
  ["nkhata-bay", "nyika", 5.5, "road"],
  ["dedza", "cape-maclear", 2.75, "road"],
  ["dedza", "liwonde", 3, "road"],
  ["cape-maclear", "liwonde", 2.5, "road"],
  ["liwonde", "zomba", 1.25, "road"],
  ["liwonde", "mulanje", 2.75, "road"],
  ["zomba", "blantyre", 1.25, "road"],
  ["zomba", "mulanje", 2, "road"],
  ["blantyre", "thyolo", 0.75, "road"],
  ["thyolo", "mulanje", 1, "road"],
  ["blantyre", "mulanje", 1.5, "road"],
  ["blantyre", "majete", 1.75, "road"],
  ["majete", "thyolo", 2.25, "road"],
  ["lilongwe", "likoma-island", 1.25, "air"],
  ["nkhata-bay", "likoma-island", 5, "boat"],
];

const graph = new Map<string, [string, number, Mode][]>();
for (const [a, b, hours, mode] of edges) {
  graph.set(a, [...(graph.get(a) ?? []), [b, hours, mode]]);
  graph.set(b, [...(graph.get(b) ?? []), [a, hours, mode]]);
}

/** Quickest way between two bases, split by how you travel. */
export function legBetween(from: string, to: string): Leg {
  const empty = { from, to, road: 0, air: 0, boat: 0, hours: 0 };
  if (from === to || !graph.has(from) || !graph.has(to)) return empty;

  const best = new Map<string, Leg>([[from, empty]]);
  const done = new Set<string>();
  while (true) {
    let current: string | null = null;
    for (const [node, leg] of best) {
      if (!done.has(node) && (current === null || leg.hours < best.get(current)!.hours)) current = node;
    }
    if (current === null) return empty;
    if (current === to) return best.get(to)!;
    done.add(current);
    const here = best.get(current)!;
    for (const [next, hours, mode] of graph.get(current)!) {
      const total = here.hours + hours;
      const known = best.get(next);
      if (!known || total < known.hours) {
        best.set(next, { ...here, to: next, [mode]: here[mode] + hours, hours: total });
      }
    }
  }
}

export function routeLegs(start: Gateway, stops: { destination: string }[], end: Gateway): Leg[] {
  if (stops.length === 0) return [];
  const points = [start as string, ...stops.map((s) => s.destination), end as string];
  return points.slice(1).map((to, i) => legBetween(points[i], to));
}

export function formatHours(hours: number): string {
  const rounded = Math.round(hours * 4) / 4;
  const h = Math.floor(rounded);
  const m = Math.round((rounded - h) * 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function describeLeg(leg: Leg): string {
  const parts: string[] = [];
  if (leg.road) parts.push(`${formatHours(leg.road)} by road`);
  if (leg.air) parts.push(`${formatHours(leg.air)} by air`);
  if (leg.boat) parts.push(`${formatHours(leg.boat)} by boat`);
  return parts.length ? `About ${parts.join(", then ")}` : "No travel";
}
