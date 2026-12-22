"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flight, reducedMotion } from "@/components/ui/Flight";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo } from "@/components/ui/Photo";
import { project } from "@/lib/catalog/geo";
import { photos } from "@/lib/catalog/photos";
import type { Destination, PhotoId } from "@/lib/catalog/types";

export type HeroStop = { slug: string; photo: PhotoId; line: string };

const STAY_MS = 3600;

/** The opening of the home page: a plane tours the country and the picture follows it. */
export function HeroJourney({ stops, destinations, children }: { stops: HeroStop[]; destinations: Destination[]; children: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [leg, setLeg] = useState<{ from: number; to: number } | null>(null);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);
  // Pictures join the page one stop ahead, so the first visit does not download them all.
  const [loaded, setLoaded] = useState(1);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => { if (reducedMotion()) setPlaying(false); });
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    if (root.current) observer.observe(root.current);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);

  const flyTo = (to: number) => {
    if (to === at && !leg) return;
    setLoaded((n) => Math.max(n, to + 1));
    setLeg({ from: at, to });
  };

  useEffect(() => {
    if (!playing || !inView || leg) return;
    const next = (at + 1) % stops.length;
    const preload = setTimeout(() => setLoaded((n) => Math.max(n, next + 1)), 900);
    const go = setTimeout(() => setLeg({ from: at, to: next }), STAY_MS);
    return () => { clearTimeout(preload); clearTimeout(go); };
  }, [playing, inView, leg, at, stops.length]);

  const place = (i: number) => destinations.find((d) => d.slug === stops[i].slug)!;
  const point = (i: number) => project(place(i).lat, place(i).lng);
  const stop = stops[at], here = place(at);

  return (
    <section ref={root} aria-label="Introduction" className="relative overflow-hidden bg-sky lg:h-[660px]">
      <div className="wrap relative z-10 pt-9 pb-7 lg:pt-24 lg:pb-0"><div className="lg:w-[37%]">{children}</div></div>

      <div className="relative h-[590px] sm:h-[480px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[61%]">
        <div className="hero-arc absolute inset-0 bg-white" />
        <div className="hero-arc hero-arc-inner absolute inset-0 bg-water">
          {stops.slice(0, loaded).map((s, i) => (
            <div key={s.slug} className={`absolute inset-0 transition-opacity duration-1000 ${i === at ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== at}>
              <Photo id={s.photo} sizes="(min-width: 1024px) 62vw, 100vw" priority={i === 0} className={i === at ? "drift" : ""} />
            </div>
          ))}
        </div>

        <MalawiMap destinations={destinations} selected={leg ? stops[leg.to].slug : stop.slug} labels="none" title="Map of Malawi showing the places pictured" className="absolute top-8 left-1/2 h-[310px] -translate-x-1/2 sm:left-6 sm:h-[360px] sm:translate-x-0 w-auto overflow-visible drop-shadow-[0_10px_18px_rgb(42_36_26/0.35)] lg:top-10 lg:left-[2%] lg:h-[500px]">
          <Flight
            key={leg ? `${leg.from}-${leg.to}` : "first"}
            from={leg ? point(leg.from) : project(-13.96, 33.77)}
            to={leg ? point(leg.to) : point(at)}
            onArrive={() => { if (leg) { setAt(leg.to); setLeg(null); } }}
          />
        </MalawiMap>

        <div className="absolute inset-x-5 bottom-18 sm:inset-x-auto sm:right-8 sm:w-[300px] rounded-panel bg-white p-4 shadow-[0_12px_28px_-10px_rgb(42_36_26/0.5)] lg:right-8 lg:bottom-32 lg:p-5">
          <div key={stop.slug} className="arrive">
            <p className="text-[1.15rem] leading-tight font-bold"><Link href={`/destinations/${stop.slug}`} className="hover:underline">{here.name}</Link></p>
            <p className="mt-1 text-[0.96rem] leading-snug">{stop.line}</p>
            {!photos[stop.photo].inMalawi && <p className="mt-1 text-[0.85rem] text-slate">Illustrative photo</p>}
          </div>
          <div className="mt-2 -mb-2 -ml-2 flex items-center">
            {stops.map((s, i) => (
              <button key={s.slug} type="button" aria-label={`Fly to ${place(i).name}`} aria-current={i === at} onClick={() => { setPlaying(false); flyTo(i); }} className="grid h-10 w-7 place-items-center">
                <span className={`block size-2.5 rounded-full transition-colors ${i === (leg?.to ?? at) ? "bg-water" : "bg-line"}`} />
              </button>
            ))}
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the tour" : "Play the tour"} className="ml-auto grid size-10 place-items-center rounded-ctl hover:bg-shoal">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">{playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M2.5 1 12.5 7l-10 6z" />}</svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
