import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/saved/SaveButton";
import { MonthPrices } from "@/components/trips/MonthPrices";
import { PriceBar } from "@/components/trips/PriceBar";
import { TripPartyProvider } from "@/components/trips/TripParty";
import { TripPriceBox } from "@/components/trips/TripPriceBox";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Photo, PhotoNote } from "@/components/ui/Photo";
import { ShareButton } from "@/components/ui/ShareButton";
import { describeLeg, routeLegs } from "@/lib/catalog/drive";
import { getCatalog } from "@/lib/catalog/server";
import { tripRoute } from "@/lib/catalog/view";
import { isDate, today } from "@/lib/dates";
import { MAX_PARTY } from "@/lib/draft";
import { withPhoto } from "@/lib/site";
import { nightsOf } from "@/lib/pricing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = (await getCatalog()).trips.find((t) => t.slug === slug);
  return trip ? withPhoto({ title: trip.name, description: `${trip.summary} ${nightsOf(trip)} nights.` }, trip.photo) : {};
}

const gatewayName = { lilongwe: "Lilongwe", blantyre: "Blantyre" };

export default async function TripPage({ params, searchParams }: Props) {
  const [{ slug }, search, catalog] = await Promise.all([params, searchParams, getCatalog()]);
  const trip = catalog.trips.find((t) => t.slug === slug);
  if (!trip) notFound();
  const legs = routeLegs(trip.start, trip.stops, trip.end);
  const whole = (value: unknown, min: number, max: number, fallback: number) => {
    const n = Number(value);
    return value !== undefined && Number.isInteger(n) && n >= min && n <= max ? n : fallback;
  };
  const start = typeof search.start === "string" && isDate(search.start) && search.start >= today() ? search.start : "";
  const initial = { startDate: start, adults: whole(search.adults, 1, MAX_PARTY - 10, 2), children: whole(search.children, 0, 10, 0) };
  const firstNight = trip.stops.map((_, i) => trip.stops.slice(0, i).reduce((sum, s) => sum + s.nights, 1));

  return (
    <TripPartyProvider initial={initial}>
    <div className="wrap pt-6">
      <p className="text-[0.96rem]"><Link href="/trips" className="link">All trips</Link></p>
      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h1 className="title-1">{trip.name}</h1>
          <p className="mt-4 text-lg"><strong className="font-semibold">{nightsOf(trip)} nights</strong> in {tripRoute(trip, catalog).join(", ")}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5"><SaveButton id={`trip:${trip.slug}`} name={trip.name} words /><ShareButton title={trip.name} /></div>
          <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-panel bg-shoal"><Photo id={trip.photo} sizes="(min-width: 1024px) 780px, 100vw" priority /></div>
          <PhotoNote id={trip.photo} />
          <p className="mt-7 max-w-[62ch] text-xl leading-relaxed">{trip.pitch}</p>
        </div>
        <div className="lg:row-span-2"><div className="lg:sticky lg:top-24"><TripPriceBox trip={trip} catalog={catalog} /></div></div>

        <div>
          <h2 className="title-2">Day by day</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_240px]">
            <ol>
              {trip.stops.map((stop, i) => {
                const place = catalog.destinations.find((d) => d.slug === stop.destination)!;
                const stay = catalog.stays.find((s) => s.slug === stop.stay);
                const last = firstNight[i] + stop.nights - 1;
                return (
                  <li key={i} className="border-t border-line py-6 first:border-0 first:pt-0">
                    <p className="text-[0.96rem] text-slate">{legs[i].hours === 0 ? "Your trip starts in" : `${describeLeg(legs[i])} from`} {i === 0 ? gatewayName[trip.start] : catalog.destinations.find((d) => d.slug === trip.stops[i - 1].destination)!.name}</p>
                    <h3 className="mt-2 flex items-baseline gap-3 text-[1.35rem]">
                      <span className="grid size-7 shrink-0 translate-y-[-2px] place-items-center rounded-full bg-sky text-[0.9rem]" aria-hidden="true">{i + 1}</span>
                      <span><Link href={`/destinations/${place.slug}`} className="hover:underline">{place.name}</Link>, {firstNight[i] === last ? `night ${last}` : `nights ${firstNight[i]} to ${last}`}</span>
                    </h3>
                    <p className="mt-2 max-w-[60ch]">{trip.notes[i]}</p>
                    <p className="mt-3 text-[0.98rem]"><span className="text-slate">Stay: </span>{stay ? <Link href={`/stays/${stay.slug}`} className="link">{stay.name}</Link> : "chosen with you"}</p>
                    {stop.activities.length > 0 && (
                      <p className="mt-1 text-[0.98rem]"><span className="text-slate">Do: </span>
                        {stop.activities.map((a, n) => <span key={a}>{n > 0 && ", "}<Link href={`/activities/${a}`} className="link">{catalog.activities.find((x) => x.slug === a)?.name}</Link></span>)}
                      </p>
                    )}
                  </li>
                );
              })}
              <li className="border-t border-line pt-6 text-[0.96rem] text-slate">{legs.at(-1)!.hours ? `${describeLeg(legs.at(-1)!)} to ${gatewayName[trip.end]}` : `Your trip ends in ${gatewayName[trip.end]}`}</li>
            </ol>
            <MalawiMap destinations={catalog.destinations} route={trip.stops.map((s) => s.destination)} start={trip.start} end={trip.end} labels="route" title={`Route of ${trip.name}`} className="mx-auto h-[520px] w-auto max-w-full overflow-visible md:sticky md:top-24" />
          </div>
          <div className="mt-16"><MonthPrices trip={trip} catalog={catalog} /></div>
        </div>
      </div>
      <PriceBar trip={trip} catalog={catalog} target="price" />
    </div>
    </TripPartyProvider>
  );
}
