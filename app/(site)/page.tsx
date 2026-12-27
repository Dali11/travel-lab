import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { StayCard } from "@/components/stays/StayCard";
import { BookingSteps } from "@/components/home/BookingSteps";
import { HeroJourney, type HeroStop } from "@/components/home/HeroJourney";
import { ServiceTickets } from "@/components/services/ServiceTickets";
import { SearchForm } from "@/components/trips/SearchForm";
import { TripCard, TripRail } from "@/components/trips/TripCard";
import { FlightsIn } from "@/components/guide/FlightsIn";
import { MoneyCheck } from "@/components/guide/MoneyCheck";
import { SeasonPicker } from "@/components/guide/SeasonPicker";
import { VisaCheck } from "@/components/guide/VisaCheck";
import { getCatalog } from "@/lib/catalog/server";
import { exampleTrip, tourOf } from "@/lib/catalog/view";
import { monthOf, today } from "@/lib/dates";

export const revalidate = 3600;

const HERO: HeroStop[] = [
  { slug: "cape-maclear", photo: "lake-island", line: "Sail, snorkel and kayak on Lake Malawi." },
  { slug: "liwonde", photo: "elephants-river", line: "See elephants from a boat on the Shire River." },
  { slug: "thyolo", photo: "tea-hills", line: "Walk through tea to an old planter's house." },
  { slug: "likoma-island", photo: "lake-rocks", line: "Fly to an island with quiet beaches." },
  { slug: "nyika", photo: "highlands", line: "Hike high, open grassland in the north." },
];

export default async function Home() {
  const catalog = await getCatalog();
  const pick = <T extends { slug: string }>(items: T[], slugs: string[]) => slugs.flatMap((slug) => items.filter((i) => i.slug === slug));
  const trips = pick(catalog.trips, ["lake-and-safari", "southern-highlands", "likoma-honeymoon", "long-weekend-on-the-lake"]);
  const stays = pick(catalog.stays, ["mvuu-camp", "pumulani", "zomba-forest-lodge", "domwe-island-camp"]);

  return (
    <>
      <HeroJourney stops={HERO} destinations={catalog.destinations} search={<SearchForm destinations={catalog.destinations} short />}>
        <h1 className="display text-[clamp(2.4rem,min(1.2rem+5vw,9.2svh),5.4rem)] !leading-[0.98]">
          {/* Broken by hand so that each line holds a whole thought. */}
          <span className="block whitespace-nowrap">Come to Malawi, </span><span className="block whitespace-nowrap">the warm heart </span><span className="block">of Africa</span>
        </h1>
        <p className="mt-2.5 max-w-[46ch] text-[0.94rem] text-white/95 lg:mt-5 lg:text-xl"><span className="max-lg:hidden">Swim in Africa’s third-largest lake, meet elephants from a boat and walk in the mountains. </span>Plan it from home and we arrange it here.</p>
      </HeroJourney>

      <section className="wrap mt-16 lg:mt-40">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div><h2 className="title-2">Ready-made trips</h2><p className="mt-3 max-w-[52ch] text-lg">Rooms, transfers and activities are planned and priced. Book a trip as it is, or change any part of it.</p></div>
          <Link href="/trips" className="link">See all {catalog.trips.length} trips</Link>
        </div>
        <div className="mb-6 max-lg:hidden"><TripCard trip={trips[0]} catalog={catalog} wide /></div>
        <div className="lg:hidden"><TripRail trips={trips} catalog={catalog} more /></div>
        <div className="max-lg:hidden"><TripRail trips={trips.slice(1)} catalog={catalog} /></div>
      </section>

      <section className="on-dark relative isolate mt-24 md:mt-32 overflow-clip bg-deep py-16 text-white md:py-24">
        <div className="wrap">
          <h2 className="title-2">Two weeks in Malawi, stop by stop</h2>
          <p className="mt-3 mb-8 max-w-[56ch] text-lg text-white/85">Watch the route, or tap any place to go there and add it to a trip of your own.</p>
          <MapExplorer destinations={catalog.destinations} tour={tourOf(catalog)} />
        </div>
      </section>

      <section className="wrap mt-24 md:mt-32">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div><h2 className="title-2">Places to stay</h2><p className="mt-3 max-w-[56ch] text-lg">Photos show the kind of place each stay is in, not the lodge itself.</p></div>
          <Link href="/stays" className="link">See all {catalog.stays.length} stays</Link>
        </div>
        {/* On phones the cards swipe sideways, with the next one showing at the edge. */}
        <ul className="-mx-5 grid snap-x snap-mandatory scroll-px-5 auto-cols-[78%] grid-flow-col gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:auto-cols-[44%] md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:auto-cols-fr lg:overflow-visible lg:px-0">
          {stays.map((stay) => <li key={stay.slug} className="snap-start"><StayCard stay={stay} destinations={catalog.destinations} /></li>)}
        </ul>
      </section>

      <section className="wrap mt-24 md:mt-32">
        <h2 className="title-2">How booking works</h2>
        <div className="mt-8"><BookingSteps example={exampleTrip(catalog)} /></div>
        <p className="mt-8"><Link href="/how-booking-works" className="link">Payments, changes and cancellations</Link></p>
      </section>

      <section className="wrap mt-24 md:mt-32">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="title-2">More than the trip itself</h2>
          <Link href="/services" className="link">All services</Link>
        </div>
        <ServiceTickets headingLevel="h3" />
      </section>

      <section className="wrap mt-24 md:mt-32">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div><h2 className="title-2">Before you fly</h2><p className="mt-3 max-w-[52ch] text-lg">Four things to sort out from home.</p></div>
          <Link href="/guide" className="link">Read the travel guide</Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="on-dark flex flex-col overflow-hidden rounded-panel bg-deep p-5 text-white md:p-8 lg:col-span-7">
            <h3 className="display text-[1.9rem]">Getting here</h3>
            <FlightsIn className="mt-4 flex-1" />
            <p className="mt-3"><Link href="/guide#flights" className="link">About flights</Link></p>
          </div>
          <div className="flex flex-col rounded-panel border border-line p-5 md:p-8 lg:col-span-5">
            <h3 className="display text-[1.9rem]">Visas</h3>
            <p className="mt-2 mb-5">A single-entry tourist visa costs US$50. Online applications take about three working days.</p>
            <VisaCheck />
            <dl className="mt-3 grid gap-3 border-t border-line pt-4">
              <div><dt className="font-semibold">Your passport needs</dt><dd>Six months left on it, and two blank pages.</dd></div>
              <div><dt className="font-semibold">Coming from a yellow fever country?</dt><dd>Bring your vaccination certificate.</dd></div>
            </dl>
            <p className="mt-auto pt-5"><Link href="/guide#visas" className="link">Visa rules</Link></p>
          </div>
          <div className="flex flex-col rounded-panel border border-line p-5 md:p-8 lg:col-span-7">
            <h3 className="display mb-5 text-[1.9rem]">When to come</h3>
            <SeasonPicker month={monthOf(today())} />
            <p className="mt-auto pt-3"><Link href="/guide#when" className="link">More on the seasons</Link></p>
          </div>
          <div className="flex flex-col rounded-panel bg-[#f1ece0] p-5 md:p-8 lg:col-span-5">
            <h3 className="display text-[1.9rem]">Money</h3>
            <p className="mt-2 mb-5">Your quote comes in US dollars. Bring some cash to change into kwacha for markets, tips and small places.</p>
            <MoneyCheck rates={catalog.rates} />
            <p className="mt-auto pt-6"><Link href="/guide#money" className="link">Cash and cards</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
