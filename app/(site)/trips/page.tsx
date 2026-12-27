import type { Metadata } from "next";
import Link from "next/link";
import { SearchPanel } from "@/components/trips/SearchPanel";
import { SearchForm } from "@/components/trips/SearchForm";
import { TripCard } from "@/components/trips/TripCard";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";
import { findTrips, interestLabels } from "@/lib/catalog/view";
import { formatDate, isDate, today } from "@/lib/dates";
import { MAX_PARTY } from "@/lib/draft";

export const metadata: Metadata = { title: "Ready-made trips", description: "Routes around Malawi with rooms, transfers and activities, priced for your dates and group." };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function TripsPage({ searchParams }: { searchParams: Search }) {
  const raw = await searchParams;
  const get = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string) : "");
  const num = (key: string, min: number, max: number) => {
    const n = Number(get(key));
    return get(key) && Number.isInteger(n) && n >= min && n <= max ? n : undefined;
  };
  const catalog = await getCatalog();
  const to = catalog.destinations.find((d) => d.slug === get("to"));
  const interest = get("interest") in interestLabels ? get("interest") : "";
  const start = isDate(get("start")) && get("start") >= today() ? get("start") : "";
  const nights = num("nights", 1, 45);
  const adults = num("adults", 1, MAX_PARTY);
  const children = num("children", 0, 10);
  const trips = findTrips(catalog, { to: to?.slug, interest, nights });

  const carry = new URLSearchParams();
  if (start) carry.set("start", start);
  if (adults) carry.set("adults", String(adults));
  if (children) carry.set("children", String(children));
  const query = carry.size ? `?${carry}` : "";

  const people = (adults ?? 2) + (children ?? 0);
  const summary = [to?.name ?? "Anywhere in Malawi", interest && interestLabels[interest as keyof typeof interestLabels].toLowerCase(), start ? `from ${formatDate(start, false)}` : "any dates", `${people} ${people === 1 ? "person" : "people"}`].filter(Boolean).join(", ");

  return (
    <>
      <PageHead title="Ready-made trips"><p>Every trip can be booked as it is, or used as a starting point and changed.</p></PageHead>
      <div className="border-y border-line bg-shoal">
        <div className="wrap py-4 md:py-6"><SearchPanel key={JSON.stringify(raw)} summary={summary}><SearchForm destinations={catalog.destinations} values={{ to: to?.slug, interest, start, nights, adults, children }} /></SearchPanel></div>
      </div>
      <div className="wrap mt-10">
        <h2 className="mb-6 text-lg">{trips.length} {trips.length === 1 ? "trip" : "trips"}{to && ` to ${to.name}`}{nights && `, closest to ${nights} nights first`}</h2>
        <div className="grid gap-6">{trips.map((trip) => <TripCard key={trip.slug} wide trip={trip} catalog={catalog} party={start || adults || children ? { startDate: start, adults, children } : undefined} query={query} />)}</div>
        <div className="py-14">
          <h3 className="title-2">{trips.length ? "Nothing quite right?" : "No ready-made trip matches that"}</h3>
          <p className="mt-2 max-w-[60ch]">Build a route yourself and see the price as you go, or tell us what you have in mind.</p>
          <div className="mt-5 flex flex-wrap items-center gap-6"><Link href="/plan" className="btn btn-go">Plan your own trip</Link><Link href="/contact" className="link">Ask us</Link></div>
        </div>
      </div>
    </>
  );
}
