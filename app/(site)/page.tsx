import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { StayRow } from "@/components/stays/StayRow";
import { HeroJourney, type HeroStop } from "@/components/home/HeroJourney";
import { SearchForm } from "@/components/trips/SearchForm";
import { TripTile } from "@/components/trips/TripTile";
import { LOGO_PLANE } from "@/components/ui/logo-paths";
import { bookingSteps } from "@/lib/content";
import { getCatalog } from "@/lib/catalog/server";

export const revalidate = 3600;

const HERO: HeroStop[] = [
  { slug: "cape-maclear", photo: "lake-sailboats", line: "Sail, snorkel and kayak on Lake Malawi." },
  { slug: "liwonde", photo: "elephants-river", line: "Watch elephants cross the Shire from a boat." },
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
      <HeroJourney stops={HERO} destinations={catalog.destinations}>
        <h1 className="title-1">See Malawi from the lake to the mountains</h1>
        <p className="mt-5 max-w-[34ch] text-lg lg:text-xl">Pick a trip or plan your own, watch the price as you go, and send it to us to book.</p>
      </HeroJourney>
      <div className="wrap relative z-20 -mt-12 lg:-mt-20">
        <div className="panel p-5 shadow-[0_18px_40px_-18px_rgb(42_36_26/0.5)] md:p-6"><SearchForm destinations={catalog.destinations} /></div>
      </div>

      <section className="wrap mt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="title-2 max-w-[22ch]">Ready-made trips you can book or change</h2>
          <Link href="/trips" className="link">See all {catalog.trips.length} trips</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-12">
          {trips.map((trip, i) => <TripTile key={trip.slug} trip={trip} catalog={catalog} className={i % 4 === 0 || i % 4 === 3 ? "md:col-span-7" : "md:col-span-5"} />)}
        </div>
      </section>

      <section className="on-dark mt-20 overflow-hidden bg-deep py-16 text-white md:py-20">
        <div className="wrap">
          <h2 className="title-2">Or build your own, place by place</h2>
          <p className="mt-3 mb-10 max-w-[56ch] text-lg text-white/85">Pick somewhere on the map and add it. Your route, drive times and price update as you go.</p>
          <MapExplorer destinations={catalog.destinations} />
        </div>
      </section>

      <section className="wrap mt-20">
        <h2 className="title-2">How booking works</h2>
        <div className="relative mt-10 hidden h-10 md:block" aria-hidden="true">
          <div className="draw-across absolute inset-x-0 top-1/2 border-t-[3px] border-dotted border-sky" />
          <svg viewBox="250 10 256 258" className="fly-across absolute left-full size-10 -translate-x-full overflow-visible"><path d={LOGO_PLANE} fill="var(--color-sky)" transform="rotate(50 378 139)" /></svg>
        </div>
        <ol className="mt-8 grid gap-8 md:mt-5 md:grid-cols-3 md:gap-12">
          {bookingSteps.map((step, i) => (
            <li key={step.title}>
              <span className="grid size-10 place-items-center rounded-full bg-water font-bold text-white" aria-hidden="true">{i + 1}</span>
              <h3 className="title-3 mt-4">{step.title}</h3>
              <p className="mt-2">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8"><Link href="/how-booking-works" className="link">Payments, changes and cancellations</Link></p>
      </section>

      <section className="wrap mt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div><h2 className="title-2">Places to stay</h2><p className="mt-2 max-w-[56ch]">Photos show the kind of place each stay is in, not the lodge itself.</p></div>
          <Link href="/stays" className="link">See all {catalog.stays.length} stays</Link>
        </div>
        {stays.map((stay) => <StayRow key={stay.slug} stay={stay} destinations={catalog.destinations} />)}
      </section>
    </>
  );
}
