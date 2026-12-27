import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StayPrice } from "@/components/stays/StayRow";
import { AddToTrip } from "@/components/trips/AddToTrip";
import { TripCard } from "@/components/trips/TripCard";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo } from "@/components/ui/Photo";
import { photos } from "@/lib/catalog/photos";
import { withPhoto } from "@/lib/site";
import { ShareButton } from "@/components/ui/ShareButton";
import { SaveButton } from "@/components/saved/SaveButton";
import { getCatalog } from "@/lib/catalog/server";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => (await getCatalog()).stays.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const stay = (await getCatalog()).stays.find((s) => s.slug === slug);
  return stay ? withPhoto({ title: stay.name, description: stay.summary }, stay.photo) : {};
}

export default async function StayPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const stay = catalog.stays.find((s) => s.slug === slug);
  if (!stay) notFound();
  const place = catalog.destinations.find((d) => d.slug === stay.destination)!;
  const activities = catalog.activities.filter((a) => a.destinations.includes(place.slug));
  const trips = catalog.trips.filter((t) => t.stops.some((s) => s.stay === stay.slug));

  return (
    <div className="wrap pt-6">
      <p className="text-[0.96rem]"><Link href="/stays" className="link">All stays</Link></p>
      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <h1 className="title-1">{stay.name}</h1>
          <p className="mt-3 text-lg">{stay.kind} in <Link href={`/destinations/${place.slug}`} className="link">{place.name}</Link>{stay.rooms && `, ${stay.rooms} rooms`}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5"><SaveButton id={`stay:${stay.slug}`} name={stay.name} words /><ShareButton title={stay.name} /></div>
          <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-panel bg-shoal">
            {stay.imageUrl ? <Image src={stay.imageUrl} alt={stay.name} fill sizes="(min-width: 1024px) 800px, 100vw" className="object-cover" priority unoptimized /> : <Photo id={stay.photo} sizes="(min-width: 1024px) 800px, 100vw" priority />}
          </div>
          {!stay.imageUrl && <p className="hint mt-2">This photo {photos[stay.photo].inMalawi ? "shows the surroundings in Malawi" : "is illustrative"}, not {stay.name} itself. We send pictures of the rooms with your quote.</p>}
          <p className="mt-7 max-w-[60ch] text-xl leading-relaxed">{stay.summary}</p>
          <ul className="mt-6 grid gap-2">{stay.features.map((f) => <li key={f} className="flex gap-3"><span className="mt-[11px] h-[3px] w-4 shrink-0 bg-water" aria-hidden="true" />{f}</li>)}</ul>
        </div>
        <aside>
          <div className="panel p-6 lg:sticky lg:top-24">
            <StayPrice stay={stay} />
            <p className="mt-4">{stay.covers ? `Covers: ${stay.covers.charAt(0).toLowerCase()}${stay.covers.slice(1)}.` : "What the rate covers, such as meals and activities, is set out in your quote."}</p>
            <div className="mt-5"><AddToTrip destination={place.slug} nights={place.suggestedNights[0]} stay={stay.slug} label="Add to my trip" /></div>
            <p className="hint mt-4">Adding a stay does not reserve it. We check rooms when you send your trip.</p>
            <MalawiMap destinations={catalog.destinations} selected={place.slug} labels="route" title={`${place.name} on a map of Malawi`} className="mx-auto mt-6 h-[300px] w-auto overflow-visible" />
          </div>
        </aside>
      </div>
      {activities.length > 0 && (
        <section className="mt-16">
          <h2 className="title-2">Things to do nearby</h2>
          <ul className="mt-5 grid gap-x-12 sm:grid-cols-2">
            {activities.map((a) => <li key={a.slug} className="border-t border-line py-4"><Link href={`/activities/${a.slug}`} className="link">{a.name}</Link><p>{a.summary}</p></li>)}
          </ul>
        </section>
      )}
      {trips.length > 0 && <section className="mt-16"><h2 className="title-2 mb-6">Trips that stay here</h2><div className="grid gap-6">{trips.map((t) => <TripCard key={t.slug} trip={t} catalog={catalog} wide />)}</div></section>}
    </div>
  );
}
