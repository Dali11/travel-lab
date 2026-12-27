"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/components/ui/Flight";
import { Photo } from "@/components/ui/Photo";
import { AFRICA_PATH, LAND_PATH, project } from "@/lib/catalog/geo";
import { photos } from "@/lib/catalog/photos";
import type { Destination, PhotoId } from "@/lib/catalog/types";
import type { FlightScene, Marker } from "./flight-scene";

export type HeroStop = { slug: string; photo: PhotoId; line: string };

const STAY_MS = 5200;
const MALAWI = project(-13.3, 34.2);

/**
 * The opening of the home page: a plane flying over the real Malawi in 3D,
 * from place to place. A still picture of the same view is there from the
 * start, and stays if the browser cannot draw the scene. Stop 0 is the arrival.
 */
export function HeroJourney({ stops, destinations, search, children }: { stops: HeroStop[]; destinations: Destination[]; search: React.ReactNode; children: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [flying, setFlying] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);
  const [drawn, setDrawn] = useState(false);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const scene = useRef<FlightScene | null>(null);
  const flight = useRef(0);

  const all = ["lilongwe", ...stops.map((s) => s.slug)];
  const places = all.map((slug) => destinations.find((d) => d.slug === slug)!);

  const flyTo = (to: number) => {
    const mine = ++flight.current;
    const arrive = () => { if (flight.current === mine) setFlying(false); };
    setAt(to);
    setFlying(true);
    if (scene.current) scene.current.fly(to, arrive);
    else setTimeout(arrive, 600);
  };

  useEffect(() => {
    let gone = false;
    const still = reducedMotion();
    const frame = requestAnimationFrame(() => { if (still) setPlaying(false); });
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    if (root.current) observer.observe(root.current);

    const place = (list: Marker[]) => list.forEach((m, i) => {
      const tag = markers.current[i], box = root.current;
      if (!tag || !box) return;
      const x = m.x * box.clientWidth, y = m.y * box.clientHeight;
      const wide = box.clientWidth >= 1024;
      // Names keep clear of the headline, the search and the edges.
      const free = wide ? x > box.clientWidth * 0.46 && x < box.clientWidth - 70 && y > 130 && y < box.clientHeight - 130 : x > 50 && x < box.clientWidth - 50 && y > box.clientHeight * 0.36 && y < box.clientHeight * 0.485;
      const show = m.visible && free && m.near > 0.12;
      tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -11px) scale(${(0.8 + 0.2 * m.near).toFixed(3)})`;
      tag.style.opacity = show ? String(Math.min(1, 0.45 + m.near)) : "0";
      tag.style.pointerEvents = show ? "auto" : "none";
    });

    const start = async () => {
      try {
        const { createFlightScene } = await import("./flight-scene");
        if (gone || !canvas.current) return;
        const made = await createFlightScene(canvas.current, places, all, still, place);
        if (gone) return made.dispose();
        scene.current = made;
        canvas.current.addEventListener("webglcontextlost", () => setDrawn(false), { once: true });
        setDrawn(true);
        made.setRunning(true);
        flyTo(0);
      } catch (error) {
        // No 3D here: the still picture stays, and the places still take turns.
        console.info("Showing the still picture:", error instanceof Error ? error.message : error);
        setFlying(false);
      }
    };
    // After the page itself is ready, so the words and the search never wait for the scene.
    const begin = () => { timer = setTimeout(start, 200); };
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      gone = true;
      clearTimeout(timer);
      window.removeEventListener("load", begin);
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the scene is made once; its places never change
  }, []);

  useEffect(() => { scene.current?.setRunning(inView && playing); }, [inView, playing, drawn]);

  useEffect(() => {
    if (!playing || !inView || flying) return;
    const next = setTimeout(() => flyTo((at + 1) % all.length), STAY_MS);
    return () => clearTimeout(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- flyTo and all follow from the props
  }, [playing, inView, flying, at]);

  const choose = (to: number) => { setPlaying(!reducedMotion()); flyTo(to); };
  const here = places[at];
  const photo = at > 0 ? stops[at - 1].photo : null;

  return (
    <section ref={root} aria-label="Introduction" className="relative bg-[#7fb0c8] text-white lg:h-[min(100svh,940px)] lg:min-h-[720px]">
      <div className="absolute inset-0 overflow-hidden">
        <Image src="/flight/still-wide.jpg" alt="An airliner over Malawi, with Lake Malawi running north to the horizon" fill sizes="100vw" priority className="hidden object-cover lg:block" />
        <Image src="/flight/still-tall.jpg" alt="An airliner over Malawi, with Lake Malawi running north to the horizon" fill sizes="100vw" priority className="object-cover lg:hidden" />
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-1000 ${drawn ? "opacity-100" : "opacity-0"}`} />
        <div className="hero-shade pointer-events-none absolute inset-0" />
        {places.map((p, i) => (
          <button key={p.slug} ref={(tag) => { markers.current[i] = tag; }} type="button" tabIndex={-1} aria-hidden="true" aria-current={i === at} onClick={() => choose(i)} className="marker" style={{ opacity: 0, pointerEvents: "none" }}>{p.name}</button>
        ))}
      </div>

      <div className="wrap pointer-events-none relative flex flex-col pt-[84px] pb-5 lg:h-full lg:pt-[max(120px,17svh)] lg:pb-0 [&_:is(a,button,form)]:pointer-events-auto">
        <div className="lg:w-[46%]">{children}</div>

        <div className="on-dark mt-[162px] mb-3 flex items-center gap-3.5 lg:mt-auto lg:mb-24 lg:w-[350px] lg:rounded-panel lg:bg-[#0b2f45]/72 lg:p-3 lg:backdrop-blur-md">
          <div className="relative hidden size-[84px] shrink-0 overflow-hidden rounded-ctl bg-[#d5e8f2] lg:block">
            {photo ? <div key={photo} className="arrive absolute inset-0"><Photo id={photo} sizes="96px" decorative /></div> : (
              <svg viewBox="-5700 -5900 8000 8900" className="size-full" role="img" aria-label="Malawi on the map of Africa">
                <path d={AFRICA_PATH} fill="#fff" />
                <path d={LAND_PATH} fill="#1d6a94" stroke="#1d6a94" strokeWidth="140" strokeLinejoin="round" />
                <circle cx={MALAWI.x} cy={MALAWI.y} r="1050" fill="none" stroke="#1d6a94" strokeWidth="190" />
              </svg>
            )}
          </div>
          <div className="min-w-0 flex-1 [text-shadow:0_1px_8px_rgb(9_40_60/0.8)] lg:[text-shadow:none]">
            <div key={at} className="arrive lg:min-h-[62px]">
              <p className="leading-tight font-bold"><Link href={at === 0 ? "/guide#flights" : `/destinations/${here.slug}`} className="hover:underline">{at === 0 ? "Fly to Lilongwe" : here.name}</Link></p>
              <p className="mt-0.5 text-[0.92rem] leading-snug">{at === 0 ? "Via Addis Ababa, Nairobi or Johannesburg." : stops[at - 1].line}{photo && !photos[photo].inMalawi && <span className="hidden text-white/75 lg:inline"> Illustrative photo.</span>}</p>
            </div>
            <div className="-mb-1 -ml-1.5 flex items-center">
              {places.map((p, i) => (
                <button key={p.slug} type="button" aria-label={`Fly to ${p.name}`} aria-current={i === at} onClick={() => choose(i)} className="grid h-8 w-7 place-items-center">
                  <span className={`block h-1 w-5 rounded-full transition-colors ${i === at ? "bg-white" : "bg-white/40"}`} />
                </button>
              ))}
              <PlayButton playing={playing} onClick={() => setPlaying((p) => !p)} />
            </div>
          </div>
        </div>

        <div className="panel relative z-10 p-4 text-ink shadow-[0_22px_50px_-18px_rgb(9_40_60/0.65)] sm:p-5 lg:absolute lg:inset-x-8 lg:bottom-0 lg:translate-y-1/2 lg:p-6">{search}</div>
      </div>
    </section>
  );
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={playing ? "Pause the tour" : "Play the tour"} className="ml-auto grid size-10 shrink-0 place-items-center rounded-ctl hover:bg-sky/20">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">{playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M2.5 1 12.5 7l-10 6z" />}</svg>
    </button>
  );
}
