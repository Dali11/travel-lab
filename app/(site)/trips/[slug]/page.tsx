import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/saved/SaveButton";
import { FollowRoute } from "@/components/trips/FollowRoute";
import { MonthPrices } from "@/components/trips/MonthPrices";
import { PriceBar } from "@/components/trips/PriceBar";
import { RouteStops, TripRail } from "@/components/trips/TripCard";
import { routePoints } from "@/components/trips/route";
import { TripPartyProvider } from "@/components/trips/TripParty";
import { TripPriceBox } from "@/components/trips/TripPriceBox";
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

  const { points, line } = routePoints(trip, catalog.destinations);
  const alike = (other: typeof trip) => other.interests.filter((x) => trip.interests.includes(x)).length;
  const others = catalog.trips.filter((t) => t !== trip).sort((a, b) => alike(b) - alike(a)).slice(0, 3);

  return (
    <TripPartyProvider initial={initial}>
    <section className="on-dark relative isolate flex min-h-[min(64svh,600px)] bg-deep text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden"><div className="drift absolute inset-0"><Photo id={trip.photo} sizes="100vw" priority /></div><div className="trip-shade absolute inset-0" /></div>
      <div className="wrap flex flex-col pt-5 pb-8 md:pb-12">
          <p className="text-[0.96rem]"><Link href="/trips" className="link">All trips</Link></p>
        <div className="mt-auto pt-24 lg:max-w-[calc(100%-440px)]">
          <h1 className="title-1">{trip.name}</h1>
          <p className="mt-4 text-xl font-semibold">{nightsOf(trip)} nights</p>
          <RouteStops names={tripRoute(trip, catalog)} onPhoto className="mt-2.5" />
          <div className="mt-6 flex flex-wrap items-center gap-2.5"><SaveButton id={`trip:${trip.slug}`} name={trip.name} words /><ShareButton title={trip.name} /></div>
        </div>
      </div>
    </section>
    <div className="wrap">
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="pt-8 lg:pt-12">
          <p className="display max-w-[40ch] text-[1.5rem] !leading-[1.32] md:text-[1.9rem]">{trip.pitch}</p>
          <PhotoNote id={trip.photo} />
        </div>
        <div className="lg:row-span-2"><div className="relative lg:sticky lg:top-24 lg:-mt-[200px] lg:rounded-panel lg:shadow-[0_24px_50px_-20px_rgb(12_43_62/0.55)]"><TripPriceBox trip={trip} catalog={catalog} /></div></div>

        <div>
          <h2 className="title-2">Day by day</h2>
          <FollowRoute stops={trip.stops.map((s) => catalog.destinations.find((d) => d.slug === s.destination)!.name)} points={points} line={line}>
            <ol>
              {trip.stops.map((stop, i) => {
                const place = catalog.destinations.find((d) => d.slug === stop.destination)!;
                const stay = catalog.stays.find((s) => s.slug === stop.stay);
                const last = firstNight[i] + stop.nights - 1;
                return (
                  <li key={i} data-stop={i} className="border-t border-line py-9 first:border-0 first:pt-0">
                    <p className="text-[0.96rem] text-slate">{legs[i].hours === 0 ? "Your trip starts in" : `${describeLeg(legs[i])} from`} {i === 0 ? gatewayName[trip.start] : catalog.destinations.find((d) => d.slug === trip.stops[i - 1].destination)!.name}</p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="relative size-[84px] shrink-0 overflow-hidden rounded-ctl bg-shoal lg:h-[104px] lg:w-[150px]"><Photo id={place.photo} sizes="150px" decorative /></div>
                      <h3 className="display text-[1.7rem] md:text-[2rem]"><Link href={`/destinations/${place.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">{place.name}</Link><span className="mt-1.5 block font-sans text-[1rem] font-semibold tracking-normal">{firstNight[i] === last ? `Night ${last}` : `Nights ${firstNight[i]} to ${last}`}</span></h3>
                    </div>
                    <p className="mt-4 max-w-[60ch]">{trip.notes[i]}</p>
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
          </FollowRoute>
          <div className="mt-16"><MonthPrices trip={trip} catalog={catalog} /></div>
        </div>
      </div>
      <section className="mt-20 md:mt-28">
        <h2 className="title-2 mb-7">Other trips</h2>
        <TripRail trips={others} catalog={catalog} />
      </section>
      <PriceBar trip={trip} catalog={catalog} target="price" />
    </div>
    </TripPartyProvider>
  );
}
