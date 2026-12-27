import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { StayCard } from "@/components/stays/StayCard";
import { BookingSteps } from "@/components/home/BookingSteps";
import { HeroJourney, type HeroStop } from "@/components/home/HeroJourney";
import { ServiceTickets } from "@/components/services/ServiceTickets";
import { SearchForm } from "@/components/trips/SearchForm";
import { TripCard, TripRail } from "@/components/trips/TripCard";
import { getCatalog } from "@/lib/catalog/server";
import { exampleTrip, tourOf } from "@/lib/catalog/view";

export const revalidate = 3600;

const HERO: HeroStop[] = [
  { slug: "cape-maclear", photo: "lake-island", line: "Sail, snorkel and kayak on Lake Malawi." },
  { slug: "liwonde", photo: "elephants-river", line: "See elephants from a boat on the Shire River." },
  { slug: "thyolo", photo: "tea-hills", line: "Walk through tea to an old planter's house." },
  { slug: "likoma-island", photo: "lake-rocks", line: "Fly to an island with quiet beaches." },
  { slug: "nyika", photo: "highlands", line: "Hike high, open grassland in the north." },
];

/** Checked 22 December 2026. The guide has the detail and the sources. */
const BEFORE = [
  { title: "Getting here", text: "Fly to Lilongwe with Ethiopian Airlines through Addis Ababa, Kenya Airways through Nairobi or Airlink through Johannesburg.", href: "/guide#flights", link: "About flights" },
  { title: "Visas", text: "Most visitors need one, including travellers from the UK, the US and Canada. You apply online before you travel, and a single-entry tourist visa was listed at US$50.", href: "/guide#visas", link: "Visa rules" },
  { title: "When to come", text: "May to November is dry, and best for seeing animals. December to April brings rain, green hills and lower lodge rates.", href: "/guide#when", link: "Month by month" },
  { title: "Money", text: "See prices here in dollars, euros, pounds or rand. Your quote comes in US dollars, and you will want some Malawian kwacha for markets and tips.", href: "/guide#money", link: "Cash and cards" },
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
        <h2 className="title-2">Before you fly</h2>
        <dl className="mt-7 grid gap-x-14 md:grid-cols-2">
          {BEFORE.map((b) => (
            <div key={b.title} className="border-t border-line py-6">
              <dt className="text-[1.25rem] font-bold">{b.title}</dt>
              <dd className="mt-2 max-w-[56ch]">{b.text} <Link href={b.href} className="link whitespace-nowrap">{b.link}</Link></dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
