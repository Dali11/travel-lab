"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flight, reducedMotion } from "@/components/ui/Flight";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo } from "@/components/ui/Photo";
import { AFRICA_PATH, AFRICA_VIEWBOX, LAND_PATH, MAP_VIEWBOX, project } from "@/lib/catalog/geo";
import { photos } from "@/lib/catalog/photos";
import type { Destination, PhotoId } from "@/lib/catalog/types";

export type HeroStop = { slug: string; photo: PhotoId; line: string };

/** Airports with flights to Lilongwe, checked 22 December 2026. The plane comes in from the first. */
const HUBS = [
  { name: "Addis Ababa", ...project(8.98, 38.8) },
  { name: "Nairobi", ...project(-1.32, 36.93) },
  { name: "Johannesburg", ...project(-26.13, 28.24) },
];
const LILONGWE = project(-13.96, 33.77);
const MALAWI = project(-13.3, 34.2);
/** How much bigger things must be drawn on the map of Africa to look the same size. */
const AFRICA_SCALE = 4300 / 370;

const ARRIVAL_MS = 2600, STAY_MS = 3600, ZOOM_MS = 1500;

/** Moves an SVG's viewBox smoothly, keeping the destination steady as it closes in. */
function useZoom(svg: React.RefObject<SVGSVGElement | null>, target: string) {
  const current = useRef(target.split(" ").map(Number));
  useEffect(() => {
    const from = current.current, to = target.split(" ").map(Number);
    const set = (box: number[]) => { current.current = box; svg.current?.setAttribute("viewBox", box.join(" ")); };
    if (from.every((n, i) => n === to[i])) return;
    if (reducedMotion()) return set(to);
    let frame = 0, start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / ZOOM_MS);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      const w = from[2] * (to[2] / from[2]) ** eased, h = (w * to[3]) / to[2];
      const k = (w - to[2]) / (from[2] - to[2]);
      set([to[0] + (from[0] - to[0]) * k, to[1] + (from[1] - to[1]) * k, w, h]);
      if (t < 1) frame = requestAnimationFrame(step);
      else set(to);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [svg, target]);
}

/**
 * The opening of the home page, for people who may never have looked for Malawi
 * on a map. A plane comes in across Africa, the map closes in on the country,
 * and the plane tours it while the picture follows. Stop 0 is the arrival.
 */
export function HeroJourney({ arrivalPhoto, stops, destinations, search, children }: { arrivalPhoto: PhotoId; stops: HeroStop[]; destinations: Destination[]; search: React.ReactNode; children: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [leg, setLeg] = useState<{ from: number; to: number } | null>(null);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);
  // Pictures join the page one stop ahead, so the first visit does not download them all.
  const [loaded, setLoaded] = useState(1);
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  const pictures = [arrivalPhoto, ...stops.map((s) => s.photo)];
  const count = pictures.length;
  const abroad = at === 0 && !leg;
  useZoom(svg, abroad ? AFRICA_VIEWBOX : MAP_VIEWBOX);

  useEffect(() => {
    const frame = requestAnimationFrame(() => { if (reducedMotion()) setPlaying(false); });
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    if (root.current) observer.observe(root.current);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);

  const goTo = (from: number, to: number) => {
    setLoaded((n) => Math.max(n, to + 1));
    if (to === 0) {
      setAt(0);
      setLeg(null);
      setRound((n) => n + 1);
    } else {
      setLeg({ from, to });
    }
  };

  useEffect(() => {
    if (!playing || !inView || leg) return;
    const next = (at + 1) % count;
    const preload = setTimeout(() => setLoaded((n) => Math.max(n, next + 1)), 900);
    const go = setTimeout(() => goTo(at, next), at === 0 ? ARRIVAL_MS + (round ? ZOOM_MS : 0) + 1800 : STAY_MS);
    return () => { clearTimeout(preload); clearTimeout(go); };
  }, [playing, inView, leg, at, round, count]);

  const place = (i: number) => destinations.find((d) => d.slug === stops[i - 1].slug)!;
  const point = (i: number) => (i === 0 ? LILONGWE : project(place(i).lat, place(i).lng));
  const label = (i: number) => (i === 0 ? "Malawi on the map of Africa" : place(i).name);

  return (
    <section ref={root} aria-label="Introduction" className="relative bg-sky lg:h-[680px]">
      <div className="wrap relative z-10 pt-7 lg:pt-20"><div className="lg:w-[36%]">{children}</div></div>

      <div className="relative mt-5 lg:absolute lg:inset-0 lg:mt-0">
        <div className="absolute inset-0 overflow-hidden lg:left-[39%]">
          <div className="hero-arc absolute inset-0 bg-white" />
          <div className="hero-arc hero-arc-inner absolute inset-0 bg-water">
            {pictures.slice(0, loaded).map((photo, i) => (
              <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ${i === at ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== at}>
                <Photo id={photo} sizes="(min-width: 1024px) 62vw, 160vw" priority={i === 0} className={i === at ? "drift" : ""} />
              </div>
            ))}
          </div>
        </div>

        <div className="wrap relative pt-18 pb-8 lg:h-full lg:pt-10 lg:pb-0">
          {/* Before the map in reading order, and on phones: searching comes first. */}
          <div className="panel relative z-10 p-4 shadow-[0_18px_40px_-18px_rgb(42_36_26/0.5)] sm:p-5 lg:absolute lg:inset-x-8 lg:bottom-0 lg:translate-y-1/2 lg:p-6">{search}</div>

          <div className="mt-4 overflow-hidden rounded-panel bg-white shadow-[0_18px_40px_-14px_rgb(42_36_26/0.55)] lg:ml-auto lg:mt-0 lg:w-[348px]">
            <div className="grid grid-cols-[150px_1fr] lg:grid-cols-1">
              <div className="h-[212px] overflow-hidden bg-shoal py-2 lg:h-[356px] lg:py-3">
                <MalawiMap svgRef={svg} viewBox={AFRICA_VIEWBOX} destinations={destinations} selected={abroad ? null : at === 0 || leg ? stops[(leg?.to ?? 1) - 1].slug : stops[at - 1].slug} labels="none"
                  title={abroad ? "Map of Africa. Malawi is in the southeast, with flights from Addis Ababa, Nairobi and Johannesburg." : "Map of Malawi showing the places pictured"}
                  className="hero-map size-full overflow-visible"
                  underlay={<path d={AFRICA_PATH} fill="#ece5d6" stroke="#b3a88c" strokeWidth="14" className={`transition-opacity duration-700 ${abroad ? "opacity-100" : "opacity-0 delay-700"}`} />}>
                  <g className={`transition-opacity duration-500 ${abroad ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
                    <path d={LAND_PATH} fill="#1d6a94" stroke="#1d6a94" strokeWidth="40" strokeLinejoin="round" />
                    <circle className="ping" cx={MALAWI.x} cy={MALAWI.y} r="520" fill="none" stroke="#1d6a94" strokeWidth="45" />
                    {HUBS.map((hub, i) => (
                      <g key={hub.name}>
                        {i > 0 && <path d={`M${hub.x} ${hub.y}L${LILONGWE.x} ${LILONGWE.y}`} stroke="#2a241a" strokeWidth="24" strokeDasharray="1 90" strokeLinecap="round" opacity="0.65" />}
                        <circle cx={hub.x} cy={hub.y} r="75" fill="#2a241a" />
                        <text x={hub.x - 140} y={hub.y + 95} textAnchor="end" className="hero-hub" fontSize="330" fontWeight="600" fill="#2a241a" stroke="#ece5d6" strokeWidth="70" paintOrder="stroke" strokeLinejoin="round">{hub.name}</text>
                      </g>
                    ))}
                    <text x={MALAWI.x - 560} y={MALAWI.y + 160} textAnchor="end" className="hero-name" fontSize="460" fontWeight="760" fill="#1d6a94" stroke="#ece5d6" strokeWidth="90" paintOrder="stroke" strokeLinejoin="round">Malawi</text>
                  </g>
                  {abroad ? (
                    <Flight key={`arrival-${round}`} from={HUBS[0]} to={LILONGWE} unit={AFRICA_SCALE} duration={ARRIVAL_MS} delay={round ? ZOOM_MS : 300} />
                  ) : (
                    <Flight key={leg ? `${leg.from}-${leg.to}` : `at-${at}`} from={leg ? point(leg.from) : point(at)} to={leg ? point(leg.to) : point(at)} delay={leg?.from === 0 ? ZOOM_MS : 0}
                      onArrive={leg ? () => { setAt(leg.to); setLeg(null); } : undefined} />
                  )}
                </MalawiMap>
              </div>
              <div key={at} className="arrive self-center p-4 lg:min-h-[122px] lg:self-auto lg:p-5 lg:pb-3">
                {at === 0 ? (
                  <>
                    <p className="text-[1.15rem] leading-tight font-bold"><Link href="/guide#flights" className="hover:underline">Fly to Lilongwe, Malawi</Link></p>
                    <p className="mt-1 text-[0.96rem] leading-snug">Change planes in Addis Ababa, Nairobi or Johannesburg.</p>
                  </>
                ) : (
                  <>
                    <p className="text-[1.15rem] leading-tight font-bold"><Link href={`/destinations/${stops[at - 1].slug}`} className="hover:underline">{place(at).name}</Link></p>
                    <p className="mt-1 text-[0.96rem] leading-snug">{stops[at - 1].line}</p>
                  </>
                )}
                {!photos[pictures[at]].inMalawi && <p className="mt-1 text-[0.85rem] text-slate">Illustrative photo</p>}
              </div>
            </div>
            <div className="flex items-center border-t border-line px-2 lg:mx-3 lg:px-0">
              {pictures.map((_, i) => (
                <button key={i} type="button" aria-label={i === 0 ? "Show Malawi on the map of Africa" : `Fly to ${label(i)}`} aria-current={i === at} onClick={() => { setPlaying(false); if (i !== at || leg) goTo(at, i); }} className="grid h-10 w-7 place-items-center">
                  <span className={`block size-2.5 rounded-full transition-colors ${i === (leg?.to ?? at) ? "bg-water" : "bg-line"}`} />
                </button>
              ))}
              <PlayButton playing={playing} onClick={() => setPlaying((p) => !p)} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={playing ? "Pause the tour" : "Play the tour"} className="ml-auto grid size-10 shrink-0 place-items-center rounded-ctl hover:bg-shoal">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">{playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M2.5 1 12.5 7l-10 6z" />}</svg>
    </button>
  );
}
