import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToTrip } from "@/components/trips/AddToTrip";
import { TripCard } from "@/components/trips/TripCard";
import { Photo, PhotoNote } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import { withPhoto } from "@/lib/site";
import { ShareButton } from "@/components/ui/ShareButton";
import { SaveButton } from "@/components/saved/SaveButton";
import { getCatalog } from "@/lib/catalog/server";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => (await getCatalog()).activities.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const activity = (await getCatalog()).activities.find((a) => a.slug === slug);
  return activity ? withPhoto({ title: activity.name, description: activity.summary }, activity.photo) : {};
}

export default async function ActivityPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const activity = catalog.activities.find((a) => a.slug === slug);
  if (!activity) notFound();
  const places = activity.destinations.map((d) => catalog.destinations.find((x) => x.slug === d)!);
  const trips = catalog.trips.filter((t) => t.stops.some((s) => s.activities.includes(activity.slug)));
  return (
    <div className="wrap pt-6">
      <p className="text-[0.96rem]"><Link href="/activities" className="link">All activities</Link></p>
      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <h1 className="title-1">{activity.name}</h1>
          <p className="mt-4 max-w-[60ch] text-lg">{activity.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5"><SaveButton id={`activity:${activity.slug}`} name={activity.name} words /><ShareButton title={activity.name} /></div>
          <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-panel bg-shoal"><Photo id={activity.photo} sizes="(min-width: 1024px) 800px, 100vw" priority /></div>
          <PhotoNote id={activity.photo} />
          <p className="mt-7 max-w-[62ch] text-lg leading-relaxed">{activity.detail}</p>
        </div>
        <aside>
          <div className="panel p-6 lg:sticky lg:top-24">
            {activity.price === null ? <p className="font-semibold">Priced in your quote</p> : <><p className="text-[1.6rem] leading-tight font-bold"><Price usd={activity.price} /></p><p className="text-slate">guide price per person</p></>}
            <p className="mt-3">Allow about {activity.hours} hours.</p>
            <h2 className="mt-6 text-base">Add it to your trip in</h2>
            <ul className="mt-3 grid gap-3">
              {places.map((p) => <li key={p.slug}><AddToTrip destination={p.slug} nights={p.suggestedNights[0]} activity={activity.slug} label={p.name} /></li>)}
            </ul>
          </div>
        </aside>
      </div>
      {trips.length > 0 && <section className="mt-16"><h2 className="title-2 mb-6">Trips that include this</h2><div className="grid gap-6">{trips.map((t) => <TripCard key={t.slug} trip={t} catalog={catalog} wide />)}</div></section>}
    </div>
  );
}
