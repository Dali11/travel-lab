"use client";

import { useEffect, useState } from "react";
import { Price } from "@/components/ui/SiteState";
import { draftFromTrip, emptyDraft } from "@/lib/draft";
import { estimate } from "@/lib/pricing";
import type { Catalog, Trip } from "@/lib/catalog/types";
import { useTripParty } from "./TripParty";

/** On phones, keeps the price and the way to book in reach while the price box is off screen. */
export function PriceBar({ trip, catalog, target }: { trip: Trip; catalog: Pick<Catalog, "stays" | "activities" | "destinations" | "rates">; target: string }) {
  const [party] = useTripParty();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const box = document.getElementById(target);
    if (!box) return;
    // Also steps aside for the footer, which it would cover.
    const showing = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target: seen, isIntersecting } of entries) showing[isIntersecting ? "add" : "delete"](seen);
      setHidden(showing.size > 0);
    });
    observer.observe(box);
    const footer = document.querySelector("footer");
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, [target]);
  if (hidden) return null;
  const price = estimate(draftFromTrip(trip, { ...emptyDraft, ...party }), catalog);
  return (
    <div className="no-print arrive fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-3 lg:hidden">
      <p className="leading-tight"><strong className="text-lg"><Price usd={price.perPerson} /></strong><span className="block text-[0.9rem] text-slate">estimate per person</span></p>
      <a href={`#${target}`} className="btn btn-go shrink-0">Choose dates</a>
    </div>
  );
}
