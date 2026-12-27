import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StayRow } from "@/components/stays/StayRow";
import { AddToTrip } from "@/components/trips/AddToTrip";
import { TripCard } from "@/components/trips/TripCard";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Months } from "@/components/ui/Months";
import { Photo, PhotoNote } from "@/components/ui/Photo";
import { describeLeg, legBetween } from "@/lib/catalog/drive";
import { withPhoto } from "@/lib/site";
import { getCatalog } from "@/lib/catalog/server";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => (await getCatalog()).destinations.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const place = (await getCatalog()).destinations.find((d) => d.slug === slug);
  return place ? withPhoto({ title: place.name, description: place.summary }, place.photo) : {};
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const place = catalog.destinations.find((d) => d.slug === slug);
  if (!place) notFound();
  const stays = catalog.stays.filter((s) => s.destination === place.slug);
  const activities = catalog.activities.filter((a) => a.destinations.includes(place.slug));
  const trips = catalog.trips.filter((t) => t.stops.some((s) => s.destination === place.slug)).slice(0, 3);
  const [min, max] = place.suggestedNights;

  return (
    <>
      <div className="wrap pt-6">
        <p className="text-[0.96rem]"><Link href="/destinations" className="link">All destinations</Link></p>
        <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            <h1 className="title-1">{place.name}</h1>
            <p className="mt-4 max-w-[56ch] text-xl">{place.summary}</p>
            <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-panel bg-shoal"><Photo id={place.photo} sizes="(min-width: 1024px) 820px, 100vw" priority /></div>
            <PhotoNote id={place.photo} />
            <div className="mt-8 grid max-w-[66ch] gap-5 text-lg leading-relaxed">{place.story.map((p) => <p key={p}>{p}</p>)}</div>
            <h2 className="title-2 mt-12">Good to know</h2>
            <ul className="mt-5 grid max-w-[66ch] gap-3">{place.goodToKnow.map((g) => <li key={g} className="flex gap-3"><span className="mt-[12px] h-[3px] w-4 shrink-0 bg-water" aria-hidden="true" />{g}</li>)}</ul>
            <h2 className="title-2 mt-12">Best months</h2>
            <div className="mt-5 max-w-[660px]"><Months best={place.bestMonths} /></div>
          </div>
          <aside>
            <div className="panel p-6 lg:sticky lg:top-24">
              <h2 className="text-base">How long</h2>
              <p>{min === max ? `${min} ${min === 1 ? "night" : "nights"}` : `${min} to ${max} nights`}</p>
              <h2 className="mt-4 text-base">Getting there</h2>
              {(["lilongwe", "blantyre"] as const).filter((g) => g !== place.slug).map((g) => <p key={g}>{describeLeg(legBetween(g, place.slug))} from {g === "lilongwe" ? "Lilongwe" : "Blantyre"}</p>)}
              <div className="mt-6"><AddToTrip destination={place.slug} nights={min} label="Add to my trip" /></div>
              <MalawiMap destinations={catalog.destinations} selected={place.slug} labels="route" title={`${place.name} on a map of Malawi`} className="mx-auto mt-6 h-[320px] w-auto overflow-visible" />
            </div>
          </aside>
        </div>
        {activities.length > 0 && (
          <section className="mt-16">
            <h2 className="title-2">Things to do</h2>
            <ul className="mt-5 grid gap-x-12 sm:grid-cols-2">{activities.map((a) => <li key={a.slug} className="border-t border-line py-4"><Link href={`/activities/${a.slug}`} className="link">{a.name}</Link><p>{a.summary}</p></li>)}</ul>
          </section>
        )}
        {stays.length > 0 && <section className="mt-16"><h2 className="title-2 mb-6">Where to stay</h2>{stays.map((s) => <StayRow key={s.slug} stay={s} destinations={catalog.destinations} />)}</section>}
        {trips.length > 0 && <section className="mt-16"><h2 className="title-2 mb-6">Trips that come here</h2><div className="grid gap-6">{trips.map((t) => <TripCard key={t.slug} trip={t} catalog={catalog} wide />)}</div></section>}
      </div>
    </>
  );
}
