import { useId } from "react";
import { LAKES_PATH, LAND_PATH, MAP_VIEWBOX, project } from "@/lib/catalog/geo";
import type { Destination, Gateway } from "@/lib/catalog/types";

type Props = {
  destinations: Destination[];
  /** Destination slugs in travel order. Draws the route and numbers the stops. */
  route?: string[];
  start?: Gateway;
  end?: Gateway;
  /** Highlighted place, on the explorer. */
  selected?: string | null;
  onSelect?: (slug: string) => void;
  tone?: "dark" | "light";
  /** "all" names every place, "route" only those on the route. */
  labels?: "all" | "route" | "none";
  /** Show only the area around the selected place, for small locator maps. */
  zoom?: boolean;
  className?: string;
  title: string;
  /** Whether to draw the route as well as number its stops. */
  line?: boolean;
  svgRef?: React.Ref<SVGSVGElement>;
  /** Starting view, when the caller moves it afterwards. */
  viewBox?: string;
  /** Draws the country from satellite pictures instead of flat colour. */
  satellite?: boolean;
  /** Drawn beneath the country. */
  underlay?: React.ReactNode;
  /** Drawn on top, in map coordinates. */
  children?: React.ReactNode;
};

/** The picture runs from 32 to 37 east and 18 to 9 south. See scripts/make-terrain.py. */
const SATELLITE = { href: "/flight/malawi-small.webp", box: { x: -38.9, y: -20, width: 486.8, height: 900 } };

/** Labels sit to the left of these places, to keep them off the lake or each other. */
const LEFT = new Set(["lilongwe", "nyika", "majete", "dedza", "nkhotakota", "blantyre", "salima", "nkhata-bay"]);
const NUDGE: Record<string, number> = { thyolo: 9, blantyre: -11, salima: -4, livingstonia: 4, nyika: -2 };

export function MalawiMap({ destinations, route = [], start, end, selected, onSelect, tone = "light", labels = "all", zoom = false, className = "", title, line = true, svgRef, viewBox: view, underlay, satellite = false, children }: Props) {
  const dark = tone === "dark";
  const at = (slug: string) => {
    const d = destinations.find((x) => x.slug === slug);
    return d ? project(d.lat, d.lng) : null;
  };
  const path = (route.length ? [start, ...route, end] : [])
    .filter((slug): slug is string => Boolean(slug))
    .filter((slug, i, all) => slug !== all[i - 1])
    .map(at)
    .filter((p): p is { x: number; y: number } => p !== null);
  // A place visited twice keeps both numbers.
  const stopNumbers = (slug: string) => route.flatMap((s, i) => (s === slug ? [i + 1] : [])).join(", ");

  const centre = zoom && selected ? at(selected) : null;
  const viewBox = centre ? `${centre.x - 95} ${centre.y - 95} 190 190` : view ?? MAP_VIEWBOX;
  const id = useId();
  const type = labels === "route" ? 19 : 15;

  return (
    <svg ref={svgRef} viewBox={viewBox} role={onSelect ? "group" : "img"} aria-label={title} className={className} style={{ fontStretch: "100%" }}>
      {underlay}
      {satellite && (
        <>
          <clipPath id={`${id}-country`}><path d={LAND_PATH} /><path d={LAKES_PATH} /></clipPath>
          <radialGradient id={`${id}-fade`}><stop offset="0.45" stopColor="#fff" stopOpacity="0.42" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <mask id={`${id}-around`} maskUnits="userSpaceOnUse" x="-39" y="-20" width="487" height="900"><ellipse cx="195" cy="410" rx="236" ry="440" fill={`url(#${id}-fade)`} /></mask>
          <image href={SATELLITE.href} {...SATELLITE.box} preserveAspectRatio="none" mask={`url(#${id}-around)`} />
          <image href={SATELLITE.href} {...SATELLITE.box} preserveAspectRatio="none" clipPath={`url(#${id}-country)`} />
          <path d={LAND_PATH} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.4" />
        </>
      )}
      {!satellite && <path d={LAND_PATH} fill={dark ? "#574d3b" : "#ece5d6"} stroke={dark ? "#8d8063" : "#b3a88c"} strokeWidth="1.2" />}
      {!satellite && <path d={LAKES_PATH} fill="#5da8d2" />}
      {line && path.length > 1 && (
        <polyline points={path.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={dark ? "#fff" : "#2a241a"} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 7" />
      )}
      {destinations.map((d) => {
        const p = project(d.lat, d.lng);
        const number = stopNumbers(d.slug);
        const isSelected = selected === d.slug;
        const highlighted = Boolean(number) || isSelected;
        if (labels === "none" && !highlighted) return null;
        const named = labels === "all" || highlighted;
        const left = LEFT.has(d.slug);
        const r = number ? 11 : isSelected ? 9 : 5;
        const name = d.name.replace(" National Park", "").replace(" Wildlife Reserve", "").replace(" tea country", "").replace("Mount ", "").replace(" and Senga Bay", "").replace(" and Mua", "").replace(" Plateau", "").replace(" Island", "");
        return (
          <g
            key={d.slug}
            {...(onSelect && {
              className: "map-place",
              role: "button",
              tabIndex: 0,
              "aria-label": d.name,
              "aria-pressed": isSelected,
              onClick: () => onSelect(d.slug),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(d.slug);
                }
              },
            })}
          >
            {onSelect && <circle cx={p.x} cy={p.y} r="19" fill="transparent" />}
            {onSelect && <circle className="map-ring" cx={p.x} cy={p.y} r="15" fill="none" stroke={dark ? "#fff" : "#2a241a"} strokeWidth="2.5" opacity="0" />}
            <circle cx={p.x} cy={p.y} r={r} fill={highlighted ? (dark ? "#fff" : "#1d6a94") : dark ? "#d8cfb8" : "#786c54"} stroke={dark ? "#0c2b3e" : "#fff"} strokeWidth="2" />
            {number && <text x={p.x} y={p.y + 4.4} textAnchor="middle" fontSize={number.length > 1 ? 9 : 12.5} fontWeight="750" fill={dark ? "#2a241a" : "#fff"}>{number}</text>}
            {named && labels !== "none" && (
              <text x={left ? p.x - r - 5 : p.x + r + 5} y={p.y + 5 + (NUDGE[d.slug] ?? 0)} textAnchor={left ? "end" : "start"} fontSize={type} fontWeight={highlighted ? 700 : 550}
                fill={dark ? "#fff" : "#2a241a"} stroke={dark ? "#0c2b3e" : "#fff"} strokeOpacity={dark ? 0.85 : 1} strokeWidth="3.5" paintOrder="stroke" strokeLinejoin="round">
                {name}
              </text>
            )}
          </g>
        );
      })}
      {children}
    </svg>
  );
}
