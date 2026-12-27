import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import { priceTrip, tripRoute } from "@/lib/catalog/view";
import { SaveButton } from "@/components/saved/SaveButton";
import type { Catalog, Trip } from "@/lib/catalog/types";

/** A trip as a large picture, for the home page. */
export function TripTile({ trip, catalog, className = "" }: { trip: Trip; catalog: Catalog; className?: string }) {
  const price = priceTrip(trip, catalog);
  return (
    <article className={`group on-dark relative isolate flex min-h-[340px] items-end overflow-hidden rounded-panel bg-deep text-white md:min-h-[430px] ${className}`}>
      <div className="zoom settle absolute inset-0 -z-10"><Photo id={trip.photo} sizes="(min-width: 768px) 60vw, 100vw" decorative /></div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#071c29]/90 via-[#071c29]/40 to-transparent to-75%" />
      <div className="flex w-full flex-wrap items-end justify-between gap-x-8 gap-y-3 p-5 md:p-7">
        <div className="max-w-[40ch]">
          <h3 className="display text-[1.9rem] md:text-[2.5rem]"><Link href={`/trips/${trip.slug}`} className="after:absolute after:inset-0">{trip.name}</Link></h3>
          <p className="mt-1.5">{price.nights} nights in {tripRoute(trip, catalog).join(", ")}</p>
        </div>
        <p><span className="text-[1.5rem] font-bold"><Price usd={price.perPerson} /></span><span className="block text-[0.94rem]">per person, two sharing{price.unpriced > 0 && <>,<br />plus {price.unpriced} priced in your quote</>}</span></p>
      </div>
      <SaveButton id={`trip:${trip.slug}`} name={trip.name} onPhoto className="absolute top-3 right-3 z-10" />
    </article>
  );
}
