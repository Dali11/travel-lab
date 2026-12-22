"use client";

import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/components/ui/SiteState";
import { MAX_STOPS } from "@/lib/draft";
import type { Draft } from "@/lib/catalog/types";

/**
 * Adds a place, a stay or an activity to "My trip". A stay or activity joins
 * the existing stop at that place, or starts a new one.
 */
export function AddToTrip({ destination, nights = 2, stay = null, activity = null, label }: { destination: string; nights?: number; stay?: string | null; activity?: string | null; label: string }) {
  const { ready, draft, setDraft } = useSite();
  const [added, setAdded] = useState(false);
  const here = draft.stops.some((s) => s.destination === destination);
  const full = draft.stops.length >= MAX_STOPS && !(here && (stay || activity));

  const add = () => {
    setDraft((current: Draft) => {
      const index = stay || activity ? current.stops.findIndex((s) => s.destination === destination) : -1;
      if (index === -1) {
        return { ...current, stops: [...current.stops, { destination, nights, stay, activities: activity ? [activity] : [] }] };
      }
      return {
        ...current,
        stops: current.stops.map((s, i) =>
          i !== index ? s : { ...s, stay: stay ?? s.stay, activities: activity && !s.activities.includes(activity) ? [...s.activities, activity] : s.activities },
        ),
      };
    });
    setAdded(true);
  };

  return (
    <div className="flex flex-wrap items-center gap-3" aria-live="polite">
      {added ? (
        <><span className="font-semibold">Added to your trip.</span><Link href="/plan" className="btn btn-go">See my trip</Link></>
      ) : (
        <button type="button" className="btn btn-go" disabled={!ready || full} onClick={add}>{full ? "Your trip is full" : label}</button>
      )}
    </div>
  );
}
