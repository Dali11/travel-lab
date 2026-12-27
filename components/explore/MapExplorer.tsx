"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlayButton } from "@/components/home/HeroJourney";
import { AddToTrip } from "@/components/trips/AddToTrip";
import { Flight, flightPath, reducedMotion } from "@/components/ui/Flight";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo } from "@/components/ui/Photo";
import { describeLeg, legBetween } from "@/lib/catalog/drive";
import { project } from "@/lib/catalog/geo";
import { photos } from "@/lib/catalog/photos";
import type { Destination, PhotoId } from "@/lib/catalog/types";

const STAY_MS = 4200;

/**
 * The map as an advert for itself: it flies a ready-made trip from its first
 * stop to its last, with travel times and a picture of each place behind it.
 * Choosing a place stops the tour and flies there instead. Fills its section,
 * which must be `relative isolate overflow-clip`.
 */
export function MapExplorer({ destinations, tour }: { destinations: Destination[]; tour: { slug: string; name: string; stops: string[] } }) {
  const [visited, setVisited] = useState<string[]>([tour.stops[0]]);
  const [heading, setHeading] = useState<string | null>(null);
  const [touring, setTouring] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState<PhotoId[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const find = (slug: string) => destinations.find((d) => d.slug === slug) ?? destinations[0];
  const at = (slug: string) => project(find(slug).lat, find(slug).lng);
  const here = visited[visited.length - 1];
  const place = find(here);
  const previous = visited[visited.length - 2];
  const next = tour.stops[visited.length] ?? null;

  useEffect(() => {
    const frame = requestAnimationFrame(() => { if (reducedMotion()) setPlaying(false); });
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "-25% 0px" });
    if (root.current) observer.observe(root.current);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!inView) return;
    // Pictures load once the map is on screen, and the next one while the plane waits.
    const wanted = [place.photo, ...(touring && next ? [find(next).photo] : [])];
    const load = setTimeout(() => setSeen((all) => [...new Set([...all, ...wanted])]), 0);
    if (!playing || !touring || heading) return () => clearTimeout(load);
    const go = setTimeout(() => (next ? setHeading(next) : setVisited([tour.stops[0]])), next ? (visited.length === 1 ? 1600 : STAY_MS) : STAY_MS + 1500);
    return () => { clearTimeout(load); clearTimeout(go); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- find and place follow from here
  }, [inView, playing, touring, heading, here, next, visited.length]);

  const choose = (slug: string) => {
    setTouring(false);
    setPlaying(false);
    if (slug === here) return;
    setSeen((all) => [...new Set([...all, find(slug).photo])]);
    // Off the tour, the map shows one hop at a time.
    setVisited([here]);
    setHeading(slug);
  };
  const resume = () => {
    if (!touring) { setTouring(true); setHeading(null); setVisited([tour.stops[0]]); setPlaying(true); }
    else setPlaying((p) => !p);
  };

  const [least, most] = place.suggestedNights;
  return (
    <div ref={root}>
      <div className="grid gap-x-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <MalawiMap destinations={destinations} route={touring ? visited : []} line={false} selected={heading ?? here} onSelect={choose} tone="dark" satellite title="Map of Malawi. Choose a place." className="map-big-labels mx-auto h-[490px] w-auto max-w-full overflow-visible md:h-[680px]">
          {visited.slice(1).map((slug, i) => <path key={slug} d={flightPath(at(visited[i]), at(slug))} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" pointerEvents="none" />)}
          <circle key={`ping-${heading ?? here}`} className="ping" cx={at(heading ?? here).x} cy={at(heading ?? here).y} r="26" fill="none" stroke="#fff" strokeWidth="3" pointerEvents="none" />
          {heading && <Flight key={`${here}-${heading}`} from={at(here)} to={at(heading)} duration={1700} size={0.8} trail="#fff" plane="#5da8d2" onArrive={() => { setVisited((v) => [...v, heading]); setHeading(null); }} />}
        </MalawiMap>

        {/* On a phone the card follows the map down the screen, so the plane and the place are seen together. */}
        <div className="sticky bottom-3 z-10 mt-3 rounded-panel bg-white px-4 py-3.5 text-ink shadow-[0_16px_36px_-10px_rgb(0_0_0/0.6)] md:static md:mt-0 md:self-center md:p-0">
          <Picture id={place.photo} seen={seen} className="relative hidden aspect-[16/9] overflow-hidden rounded-t-panel bg-shoal md:block" />
          <div className="md:p-7">
          <div className="flex items-start gap-3">
            <Picture id={place.photo} seen={seen} className="relative size-[72px] shrink-0 overflow-hidden rounded-ctl bg-shoal md:hidden" />
            <div key={here} className="arrive min-w-0 flex-1" aria-live={touring ? "off" : "polite"}>
              <p className="text-[0.94rem] text-slate">{previous ? `${describeLeg(legBetween(previous, here))} from ${find(previous).name}` : touring ? "Start here, at the main airport" : place.region}</p>
              <h3 className="mt-0.5 text-[1.35rem] md:font-(family-name:--font-display) md:text-[2.4rem] md:font-medium">{place.name}</h3>
              <p className="mt-2 hidden text-lg md:block">{place.summary}</p>
              <p className="mt-1 hidden text-slate md:block">Most people stay {least === most ? least : `${least} to ${most}`} {most === 1 ? "night" : "nights"}.{!photos[place.photo].inMalawi && " Illustrative photo."}</p>
            </div>
            <PlayButton playing={playing && touring} onClick={resume} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-5">
            <AddToTrip key={here} destination={here} nights={least} label={`Add ${place.name}`} />
            <Link href={`/destinations/${here}`} className="link">Read more</Link>
          </div>
          <p className="mt-3 border-t border-line pt-2.5 text-[0.94rem] md:pt-3">{touring ? <>Stop {visited.length} of {tour.stops.length} on <Link href={`/trips/${tour.slug}`} className="link">{tour.name}</Link></> : "Tap another place to fly there."}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The place's photo, fading over the last one. */
function Picture({ id, seen, className }: { id: PhotoId; seen: PhotoId[]; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {seen.map((photo) => (
        <div key={photo} className={`absolute inset-0 transition-opacity duration-700 ${photo === id ? "opacity-100" : "opacity-0"}`}><Photo id={photo} sizes="(min-width: 768px) 560px, 96px" decorative /></div>
      ))}
    </div>
  );
}
