import { SatelliteGround } from "@/components/ui/SatelliteGround";
import type { Catalog, Trip } from "@/lib/catalog/types";
import { arc, routePoints, same } from "./route";

/** Where a trip goes, on satellite pictures, framed to fill an upright strip. The line draws itself when its card is first seen. */
export function RouteMap({ trip, destinations, wide = false, className = "" }: { trip: Trip; destinations: Catalog["destinations"]; /** Drawn larger on wide screens, so the numbers are smaller in proportion. */ wide?: boolean; className?: string }) {
  const { points, line } = routePoints(trip, destinations);
  const xs = line.map((p) => p.x), ys = line.map((p) => p.y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // The strip is about 116 by 235 pixels on a phone, and squarer when wide. Keep room for the numbers inside it.
  const width = Math.max(150, (right - left) * 1.62, (bottom - top) * (wide ? 0.92 : 0.52));
  const height = width * 2;
  const px = width / 116;
  const r = (points.length > 5 ? 8 : 10) * (wide ? 0.78 : 1) * px;
  const legs = line.slice(1).map((to, i) => [line[i], to] as const).filter(([a, b]) => !same(a, b));
  return (
    <svg viewBox={`${(left + right - width) / 2} ${(top + bottom - height) / 2} ${width} ${height}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Map of the route: ${points.map((p) => p.name).join(", ")}`} className={`route-map bg-deep ${className}`}>
      <SatelliteGround />
      {legs.map(([a, b], i) => <path key={i} d={arc(a, b)} pathLength={1} className="route-leg" style={{ "--n": i } as React.CSSProperties} fill="none" stroke="#fff" strokeWidth={2 * px} strokeLinecap="round" />)}
      {points.map((p) => (
        <g key={p.name} className="route-stop" style={{ "--n": p.numbers[0] - (legs.length < line.length - 1 ? 1 : 0) } as React.CSSProperties}>
          <circle cx={p.x} cy={p.y} r={r} fill="#fff" stroke="#0c2b3e" strokeOpacity="0.5" strokeWidth={px} />
          <text x={p.x} y={p.y + r * 0.37} textAnchor="middle" fontSize={r * (p.numbers.length > 1 ? 0.85 : 1.12)} fontWeight="750" fill="#0c2b3e">{p.numbers.join(",")}</text>
        </g>
      ))}
    </svg>
  );
}
