import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import type { Destination, Stay } from "@/lib/catalog/types";

/** Shows the surroundings until the operator adds a real picture of the property. */
export function StayRow({ stay, destinations }: { stay: Stay; destinations: Destination[] }) {
  const place = destinations.find((d) => d.slug === stay.destination);
  return (
    <article className="group relative grid gap-4 border-t border-line py-7 sm:grid-cols-[220px_1fr] md:grid-cols-[260px_1fr_200px] md:gap-8">
      <div className="reveal zoom relative aspect-[16/10] self-start overflow-hidden rounded-panel bg-shoal sm:aspect-[4/3]">
        {stay.imageUrl ? (
          <Image src={stay.imageUrl} alt="" fill sizes="(min-width: 640px) 260px, 100vw" className="object-cover" unoptimized />
        ) : (
          <Photo id={stay.photo} sizes="(min-width: 640px) 260px, 100vw" decorative />
        )}
      </div>
      <div>
        <h3 className="text-[1.25rem]"><Link href={`/stays/${stay.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{stay.name}</Link></h3>
        <p className="mt-1 font-medium text-water">{stay.kind} in {place?.name}</p>
        <p className="mt-2 max-w-[60ch]">{stay.summary}</p>
      </div>
      <div className="sm:col-start-2 md:col-start-auto md:text-right"><StayPrice stay={stay} /></div>
    </article>
  );
}

export function StayPrice({ stay }: { stay: Stay }) {
  if (!stay.rate) return <p className="font-semibold">Priced in your quote</p>;
  return (
    <>
      <p className="text-[1.4rem] leading-tight font-bold [font-stretch:108%]"><Price usd={stay.rate.low} /></p>
      <p className="text-[0.94rem] text-slate">per adult sharing, per night</p>
      {stay.rate.high > stay.rate.low && <p className="text-[0.94rem] text-slate"><Price usd={stay.rate.high} /> July to November</p>}
    </>
  );
}
