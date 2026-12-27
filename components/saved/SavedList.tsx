"use client";

import Link from "next/link";
import { AddToTrip } from "@/components/trips/AddToTrip";
import { Photo } from "@/components/ui/Photo";
import { Price, useSite, type SavedId } from "@/components/ui/SiteState";
import { describeLeg, legBetween } from "@/lib/catalog/drive";
import { priceTrip, tripRoute } from "@/lib/catalog/view";
import type { Catalog, PhotoId } from "@/lib/catalog/types";
import { SaveButton } from "./SaveButton";

type Column = { key: SavedId; name: string; href: string; photo: PhotoId; rows: React.ReactNode[]; action?: React.ReactNode };

export function SavedList({ catalog }: { catalog: Catalog }) {
  const { ready, saved } = useSite();
  if (!ready) return <div className="wrap min-h-[50vh]" aria-busy="true"><p>Loading your saved list</p></div>;

  // Newest first. Anything that has since left the site drops out.
  const pick = <T extends { slug: string }>(kind: string, items: T[]) => [...saved].reverse().flatMap((id) => items.filter((i) => id === `${kind}:${i.slug}`));
  const trips = pick("trip", catalog.trips), stays = pick("stay", catalog.stays), activities = pick("activity", catalog.activities);
  const placeName = (slug: string) => catalog.destinations.find((d) => d.slug === slug)?.name ?? slug;

  if (!trips.length && !stays.length && !activities.length) {
    return (
      <div className="wrap min-h-[40vh]">
        <p className="max-w-[56ch] text-lg">Nothing saved yet. Press the heart on a trip, a stay or an activity and it appears here, ready to compare.</p>
        <div className="mt-6 flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">See ready-made trips</Link><Link href="/stays" className="link">Places to stay</Link></div>
      </div>
    );
  }

  return (
    <div className="wrap grid gap-16">
      {trips.length > 0 && (
        <Compare title="Trips" labels={["Per person, two sharing", "Nights", "Route", "Starts and ends", "Activities included"]}
          columns={trips.map((t) => {
            const price = priceTrip(t, catalog);
            const city = { lilongwe: "Lilongwe", blantyre: "Blantyre" };
            return {
              key: `trip:${t.slug}`, name: t.name, href: `/trips/${t.slug}`, photo: t.photo,
              rows: [
                <><strong className="text-lg">From <Price usd={price.perPerson} /></strong>{price.unpriced > 0 && <span className="block text-[0.94rem] text-slate">plus {price.unpriced} priced in your quote</span>}</>,
                price.nights, tripRoute(t, catalog).join(", "), t.start === t.end ? city[t.start] : `${city[t.start]} to ${city[t.end]}`,
                t.stops.flatMap((s) => s.activities).map((a) => catalog.activities.find((x) => x.slug === a)?.name).join(", ") || "Chosen with you",
              ],
              action: <Link href={`/trips/${t.slug}`} className="btn btn-go btn-small">See dates and book</Link>,
            };
          })} />
      )}
      {stays.length > 0 && (
        <Compare title="Stays" labels={["Per adult, per night", "Type", "Place", "From Lilongwe", "Rooms", "Rate covers", "Known for"]}
          columns={stays.map((s) => ({
            key: `stay:${s.slug}`, name: s.name, href: `/stays/${s.slug}`, photo: s.photo,
            rows: [
              s.rate ? <><strong className="text-lg"><Price usd={s.rate.low} /></strong>{s.rate.high > s.rate.low && <span className="block text-[0.94rem] text-slate"><Price usd={s.rate.high} /> July to November</span>}</> : "Priced in your quote",
              s.kind, placeName(s.destination), s.destination === "lilongwe" ? "In the city" : describeLeg(legBetween("lilongwe", s.destination)),
              s.rooms ?? "Ask us", s.covers ?? "Set out in your quote", s.features.join(", "),
            ],
            action: <AddToTrip destination={s.destination} nights={catalog.destinations.find((d) => d.slug === s.destination)?.suggestedNights[0]} stay={s.slug} label="Add to my trip" />,
          }))} />
      )}
      {activities.length > 0 && (
        <Compare title="Activities" labels={["Per person", "Time", "Where"]}
          columns={activities.map((a) => ({
            key: `activity:${a.slug}`, name: a.name, href: `/activities/${a.slug}`, photo: a.photo,
            rows: [a.price === null ? "Priced in your quote" : <strong key="price" className="text-lg"><Price usd={a.price} /></strong>, `About ${a.hours} hours`, a.destinations.map(placeName).join(", ")],
            action: <Link href={`/activities/${a.slug}`} className="btn btn-plain btn-small">See details</Link>,
          }))} />
      )}
    </div>
  );
}

/** Side by side. Row names sit above each value, because on phones a first column of names would take half the screen. */
function Compare({ title, labels, columns }: { title: string; labels: string[]; columns: Column[] }) {
  return (
    <section>
      <h2 className="title-2">{title}</h2>
      <div className="-mx-5 mt-5 overflow-x-auto px-5 pb-3 md:mx-0 md:px-0" role="region" aria-label={`${title} side by side`} tabIndex={0}>
        {/* Every card shares the same rows, so a value lines up with its neighbours however long they are. */}
        <ul className="grid w-max auto-cols-[262px] grid-flow-col gap-x-4" style={{ gridTemplateRows: `repeat(${labels.length + 3}, auto)` }}>
          {columns.map((c) => (
            <li key={c.key} className="panel relative grid grid-rows-subgrid overflow-hidden" style={{ gridRow: `span ${labels.length + 3}` }}>
              <div className="relative aspect-[16/9] bg-shoal"><Photo id={c.photo} sizes="262px" decorative /></div>
              <h3 className="title-3 px-4 pt-4 pb-3"><Link href={c.href} className="hover:underline">{c.name}</Link></h3>
              <dl className="contents">
                {labels.map((label, i) => <div key={label} className="mx-4 border-t border-line py-2.5"><dt className="text-[0.88rem] text-slate">{label}</dt><dd className="leading-snug">{c.rows[i]}</dd></div>)}
              </dl>
              <div className="p-4 pt-2">{c.action}</div>
              <SaveButton id={c.key} name={c.name} onPhoto className="absolute top-3 right-3" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
