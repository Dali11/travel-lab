import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import { priceTrip, tripRoute, type Party } from "@/lib/catalog/view";
import { SaveButton } from "@/components/saved/SaveButton";
import type { Catalog, Trip } from "@/lib/catalog/types";

export function TripRow({ trip, catalog, party, query = "" }: { trip: Trip; catalog: Catalog; party?: Party; query?: string }) {
  const price = priceTrip(trip, catalog, party);
  const href = `/trips/${trip.slug}${query}`;
  return (
    <article className="group relative grid gap-5 border-t border-line py-7 sm:grid-cols-[240px_1fr] lg:grid-cols-[320px_1fr_230px] lg:gap-8">
      <div className="reveal zoom relative aspect-[16/10] overflow-hidden rounded-panel bg-shoal sm:aspect-[4/3] lg:aspect-[16/10]">
        <Photo id={trip.photo} sizes="(min-width: 1024px) 320px, (min-width: 640px) 240px, 100vw" decorative />
      </div>
      <div>
        <h3 className="text-[1.45rem]">
          <Link href={href} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{trip.name}</Link>
        </h3>
        <p className="mt-2 max-w-[56ch]">{trip.summary}</p>
        <p className="mt-3 text-[0.96rem] text-slate"><strong className="font-semibold text-ink">{price.nights} nights</strong> in {tripRoute(trip, catalog).join(", ")}</p>
      </div>
      <div className="sm:col-start-2 lg:col-start-auto lg:text-right">
        <p className="text-[0.94rem] text-slate">{party?.startDate ? "Estimate" : "From"}</p>
        <p className="text-[1.6rem] leading-tight font-bold [font-stretch:108%]"><Price usd={price.perPerson} /></p>
        <p className="text-[0.94rem] text-slate">per person{party?.adults || party?.children ? "" : ", two sharing"}</p>
        {price.unpriced > 0 && <p className="mt-1 text-[0.94rem] text-slate">plus {price.unpriced} {price.unpriced === 1 ? "item" : "items"} priced in your quote</p>}
      </div>
      <SaveButton id={`trip:${trip.slug}`} name={trip.name} onPhoto className="absolute top-9 left-2 z-10" />
    </article>
  );
}
