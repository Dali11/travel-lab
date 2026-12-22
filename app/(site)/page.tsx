import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { StayRow } from "@/components/stays/StayRow";
import { SearchForm } from "@/components/trips/SearchForm";
import { TripRow } from "@/components/trips/TripRow";
import { Photo } from "@/components/ui/Photo";
import { bookingSteps } from "@/lib/content";
import { getCatalog } from "@/lib/catalog/server";

export const revalidate = 3600;

export default async function Home() {
  const catalog = await getCatalog();
  const pick = <T extends { slug: string }>(items: T[], slugs: string[]) => slugs.flatMap((slug) => items.filter((i) => i.slug === slug));
  const trips = pick(catalog.trips, ["lake-and-safari", "southern-highlands", "likoma-honeymoon", "long-weekend-on-the-lake"]);
  const stays = pick(catalog.stays, ["mvuu-camp", "pumulani", "zomba-forest-lodge", "domwe-island-camp"]);

  return (
    <>
      <section className="on-dark">
        <div className="relative bg-water text-white md:min-h-[520px]">
          <div className="relative h-[250px] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[56%]">
            <Photo id="lake-sailboats" sizes="(min-width: 768px) 56vw, 100vw" priority className="object-[72%_60%]" />
          </div>
          <div className="wrap relative pt-9 pb-20 md:pt-20 md:pb-36">
            <div className="md:w-[40%]">
              <h1 className="title-1">Book your trip around Malawi</h1>
              <p className="mt-5 max-w-[34ch] text-lg md:text-xl">Lake, safari and mountain in one route, with the price in view as you plan.</p>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap relative -mt-12 md:-mt-20">
        <div className="panel p-5 shadow-[0_18px_40px_-18px_rgb(6_42_61/0.45)] md:p-6"><SearchForm destinations={catalog.destinations} /></div>
      </div>

      <section className="wrap mt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="title-2 max-w-[22ch]">Ready-made trips you can book or change</h2>
          <Link href="/trips" className="link">See all {catalog.trips.length} trips</Link>
        </div>
        {trips.map((trip) => <TripRow key={trip.slug} trip={trip} catalog={catalog} />)}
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
        <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-12">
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
          <h2 className="title-2">Places to stay</h2>
          <Link href="/stays" className="link">See all {catalog.stays.length} stays</Link>
        </div>
        {stays.map((stay) => <StayRow key={stay.slug} stay={stay} destinations={catalog.destinations} />)}
      </section>
    </>
  );
}
