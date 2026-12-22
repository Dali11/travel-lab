"use client";

import Link from "next/link";
import { useState } from "react";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo } from "@/components/ui/Photo";
import { AddToTrip } from "@/components/trips/AddToTrip";
import type { Destination } from "@/lib/catalog/types";

export function MapExplorer({ destinations, initial = "cape-maclear" }: { destinations: Destination[]; initial?: string }) {
  const [slug, setSlug] = useState(initial);
  const place = destinations.find((d) => d.slug === slug) ?? destinations[0];
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-14">
      <MalawiMap destinations={destinations} selected={place.slug} onSelect={setSlug} tone="dark" title="Map of Malawi. Choose a place." className="mx-auto h-[560px] w-auto max-w-full overflow-visible md:h-[720px]" />
      <div className="self-center">
        <div aria-live="polite">
          <div className="relative aspect-[16/9] overflow-hidden rounded-ctl">
            <Photo key={place.photo} id={place.photo} sizes="(min-width: 768px) 600px, 100vw" />
          </div>
          <h3 className="mt-6 text-[1.7rem]">{place.name}</h3>
          <p className="mt-2 max-w-[52ch] text-lg text-white/85">{place.summary}</p>
          <p className="mt-2 text-white/75">Most people stay {place.suggestedNights[0] === place.suggestedNights[1] ? place.suggestedNights[0] : `${place.suggestedNights[0]} to ${place.suggestedNights[1]}`} {place.suggestedNights[1] === 1 ? "night" : "nights"}.</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <AddToTrip key={place.slug} destination={place.slug} nights={place.suggestedNights[0]} label={`Add ${place.name}`} />
          <Link href={`/destinations/${place.slug}`} className="link">Read about {place.name}</Link>
        </div>
      </div>
    </div>
  );
}
