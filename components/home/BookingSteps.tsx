"use client";

import { useEffect, useRef, useState } from "react";
import { Price } from "@/components/ui/SiteState";
import { LOGO_PLANE } from "@/components/ui/logo-paths";
import { bookingSteps } from "@/lib/content";

export type ExampleTrip = { name: string; places: string[]; groups: { label: string; amount: number }[]; total: number; people: number; nights: number };

/** Plays its children's entrance each time it scrolls into view. Shown finished until the script runs. */
function Scene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState<boolean | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6) setPlay(true);
      else if (!e.isIntersecting) setPlay(false);
    }, { threshold: [0, 0.6] });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} data-play={play ?? undefined} className="scene relative h-[212px]" aria-hidden="true">{children}</div>;
}

const plane = (className: string) => <svg viewBox="250 10 256 258" className={`overflow-visible ${className}`}><path d={LOGO_PLANE} transform="rotate(50 378 139)" fill="currentColor" /></svg>;
const slip = "absolute inset-x-0 mx-auto w-full max-w-[300px] rounded-panel bg-white p-4 text-ink shadow-[0_14px_28px_-12px_rgb(42_36_26/0.55)]";
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

/** How booking works, acted out with one of the real trips. Cards stack as you scroll on a phone. */
export function BookingSteps({ example, headingLevel: H = "h3" }: { example: ExampleTrip; headingLevel?: "h2" | "h3" }) {
  const scenes = [
    <div key="route" className={`${slip} top-3`}>
      <p className="font-bold">{example.name}</p>
      <ol className="relative mt-3 grid gap-2.5 pl-6">
        <span className="scene-draw absolute top-2 bottom-2 left-[6px] border-l-[3px] border-dotted border-water" />
        {example.places.map((p, i) => <li key={p} className="scene-in relative text-[0.96rem]" style={delay(250 + i * 380)}><span className="absolute top-1.5 -left-6 size-[15px] rounded-full border-[3px] border-white bg-water" />{p}</li>)}
      </ol>
      <span className="scene-fly absolute top-9 right-5 size-11 text-sky">{plane("size-full")}</span>
    </div>,
    <div key="quote" className={`${slip} scene-rise top-1`}>
      <p className="flex justify-between font-bold"><span>Your quote</span><span className="font-normal text-slate">Example</span></p>
      <dl className="mt-2 grid gap-1.5 text-[0.96rem]">
        {example.groups.map((g, i) => <div key={g.label} className="scene-in flex justify-between" style={delay(350 + i * 260)}><dt>{g.label}</dt><dd><Price usd={g.amount} /></dd></div>)}
      </dl>
      <p className="scene-pop mt-2.5 flex items-baseline justify-between border-t border-line pt-2.5 font-bold" style={delay(1250)}><span>For {example.people} people</span><span className="text-[1.5rem] leading-none text-water"><Price usd={example.total} /></span></p>
    </div>,
    <div key="ticket" className={`${slip} top-2 overflow-hidden !p-0`}>
      <div className="bg-sky px-4 py-2.5 font-bold">Travel Lab Malawi</div>
      <div className="flex items-center justify-between gap-2 px-4 pt-4"><span className="text-[1.4rem] font-bold">Home</span><span className="relative h-7 flex-1"><span className="absolute inset-x-1 top-1/2 border-t-[3px] border-dotted border-line" /><span className="scene-cross absolute top-0 size-7 text-water">{plane("size-full")}</span></span><span className="text-[1.4rem] font-bold">Malawi</span></div>
      <p className="px-4 pt-1 pb-12 text-slate">{example.nights} nights, {example.people} people</p>
      <span className="scene-stamp absolute right-4 bottom-2.5 rounded-ctl border-[3px] border-reef bg-white px-3 py-1 text-[1.15rem] font-extrabold text-reef">Confirmed</span>
    </div>,
  ];
  const looks = ["bg-sky text-ink", "bg-[#ece5d6] text-ink", "on-dark bg-water text-white"];
  return (
    <ol className="grid gap-5 md:grid-cols-3">
      {bookingSteps.map((step, i) => (
        <li key={step.title} className={`sticky flex min-h-[450px] flex-col rounded-[18px] p-5 shadow-[0_-10px_24px_-14px_rgb(42_36_26/0.5)] md:static md:p-6 md:shadow-none ${looks[i]}`} style={{ top: `${84 + i * 14}px` }}>
          <Scene>{scenes[i]}</Scene>
          <H className="display mt-6 text-[1.95rem]"><span className="mr-2.5">{i + 1}.</span>{step.title}</H>
          <p className="mt-2">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
