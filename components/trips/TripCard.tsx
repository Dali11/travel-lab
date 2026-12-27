import Link from "next/link";
import { SaveButton } from "@/components/saved/SaveButton";
import { Photo } from "@/components/ui/Photo";
import { Seen } from "@/components/ui/Seen";
import { Price } from "@/components/ui/SiteState";
import type { Catalog, Trip } from "@/lib/catalog/types";
import { priceTrip, tripRoute, type Party } from "@/lib/catalog/view";
import { RouteMap } from "./RouteMap";

/** The places on a trip, numbered to match its map. */
export function RouteStops({ names, onPhoto = false, className = "" }: { names: string[]; onPhoto?: boolean; className?: string }) {
  return (
    <ol className={`flex flex-wrap gap-x-3.5 gap-y-1.5 text-[0.96rem] ${className}`}>
      {names.map((name, i) => <li key={name} className="flex items-center gap-1.5"><span className={`grid size-[21px] shrink-0 place-items-center rounded-full text-[0.78rem] font-bold ${onPhoto ? "bg-white text-ink" : "bg-water text-white"}`} aria-hidden="true">{i + 1}</span>{name.replace(" National Park", "").replace(" Wildlife Reserve", "")}</li>)}
    </ol>
  );
}

/** A trip with its photo and the route on a map. `wide` lays it out sideways once there is room. */
export function TripCard({ trip, catalog, party, query = "", wide = false }: { trip: Trip; catalog: Catalog; party?: Party; query?: string; wide?: boolean }) {
  const price = priceTrip(trip, catalog, party);
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-panel border border-line bg-white transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgb(12_43_62/0.45)] ${wide ? "md:flex-row" : ""}`}>
      <Seen className={`grid h-[235px] shrink-0 grid-cols-[1fr_38%] gap-[3px] overflow-hidden ${wide ? "md:h-auto md:min-h-[330px] md:w-[56%]" : "lg:h-[310px]"}`}>
        <div className="zoom relative overflow-hidden bg-shoal"><Photo id={trip.photo} sizes={wide ? "(min-width: 768px) 440px, 62vw" : "(min-width: 1024px) 260px, 60vw"} decorative /></div>
        <div className="relative bg-deep"><RouteMap trip={trip} destinations={catalog.destinations} wide={wide} className="absolute inset-0 size-full" /></div>
      </Seen>
      <div className={`flex flex-1 flex-col p-5 ${wide ? "md:p-8" : ""}`}>
        <h3 className={`display text-[1.8rem] ${wide ? "md:text-[2.3rem]" : ""}`}><Link href={`/trips/${trip.slug}${query}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{trip.name}</Link></h3>
        <p className="mt-2 max-w-[48ch]">{trip.summary}</p>
        <RouteStops names={tripRoute(trip, catalog)} className="mt-4 mb-5" />
        <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
          <p className="leading-snug">
            {party?.startDate && <span className="block text-[0.94rem] text-slate">Estimate for your dates</span>}
            <strong className="text-[1.55rem] [font-stretch:108%]"><Price usd={price.perPerson} /></strong>
            <span className="block text-[0.92rem] text-slate">per person{party?.adults || party?.children ? "" : ", two sharing"}{price.unpriced > 0 && <><br />plus {price.unpriced} priced in your quote</>}</span>
          </p>
          <p className="shrink-0 text-right font-semibold">{price.nights} nights</p>
        </div>
      </div>
      <SaveButton id={`trip:${trip.slug}`} name={trip.name} onPhoto className="absolute top-3 left-3 z-10" />
    </article>
  );
}

/** Trip cards that swipe sideways on phones, with the next one showing at the edge. */
export function TripRail({ trips, catalog, more }: { trips: Trip[]; catalog: Catalog; /** Ends the phone rail with a way to all trips. */ more?: boolean }) {
  return (
    <ul className="-mx-5 grid snap-x snap-mandatory scroll-px-5 auto-cols-[85%] grid-flow-col gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none] sm:auto-cols-[46%] md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
      {trips.map((trip) => <li key={trip.slug} className="snap-start"><TripCard trip={trip} catalog={catalog} /></li>)}
      {more && <li className="snap-start lg:hidden"><Link href="/trips" className="on-dark display flex h-full items-end rounded-panel bg-deep p-6 text-[2rem] text-white">See all {catalog.trips.length} trips</Link></li>}
    </ul>
  );
}
