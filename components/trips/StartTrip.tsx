"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSite } from "@/components/ui/SiteState";
import { draftFromTrip } from "@/lib/draft";
import type { Trip } from "@/lib/catalog/types";

/** Loads a ready-made trip into "My trip", asking first if that replaces one. */
export function StartTrip({ trip, party }: { trip: Trip; party: { startDate: string; adults: number; children: number } }) {
  const router = useRouter();
  const { ready, draft, setDraft } = useSite();
  const [asking, setAsking] = useState<string | null>(null);

  const load = (to: string) => {
    setDraft((current) => draftFromTrip(trip, { ...current, ...party }));
    router.push(to);
  };
  const go = (to: string) => (draft.stops.length > 0 && draft.from !== trip.slug ? setAsking(to) : load(to));

  if (asking) {
    return (
      <div role="alertdialog" aria-label="Replace your trip?" className="rounded-ctl bg-shoal p-4">
        <p className="font-semibold">You already have a trip in progress. Replace it with this one?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" autoFocus className="btn btn-go btn-small" onClick={() => load(asking)}>Replace my trip</button>
          <button type="button" className="btn btn-plain btn-small" onClick={() => setAsking(null)}>Keep my trip</button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-2.5">
      <button type="button" disabled={!ready} className="btn btn-go" onClick={() => go("/book")}>Book this trip</button>
      <button type="button" disabled={!ready} className="btn btn-plain" onClick={() => go("/plan")}>Change this trip</button>
    </div>
  );
}
