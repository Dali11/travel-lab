import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import { SaveButton } from "@/components/saved/SaveButton";
import type { Destination, Stay } from "@/lib/catalog/types";

/** Shows the surroundings until the operator adds a real picture of the property. */
export function StayRow({ stay, destinations }: { stay: Stay; destinations: Destination[] }) {
  const place = destinations.find((d) => d.slug === stay.destination);
  return (
    <article className="group relative grid grid-cols-[112px_1fr] gap-x-4 border-t border-line py-5 sm:grid-cols-[220px_1fr] sm:py-7 md:grid-cols-[260px_1fr_200px] md:gap-8">
      <div className="reveal zoom relative row-span-2 aspect-[4/5] self-start overflow-hidden rounded-panel bg-shoal sm:aspect-[4/3] md:row-span-1">
        {stay.imageUrl ? (
          <Image src={stay.imageUrl} alt="" fill sizes="(min-width: 640px) 260px, 150px" className="object-cover" unoptimized />
        ) : (
          <Photo id={stay.photo} sizes="(min-width: 640px) 260px, 150px" decorative />
        )}
      </div>
      <div>
        <h3 className="pr-10 text-[1.15rem] sm:text-[1.25rem] md:pr-0"><Link href={`/stays/${stay.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{stay.name}</Link></h3>
        <p className="mt-0.5 text-[0.96rem] font-medium text-water sm:mt-1 sm:text-base">{stay.kind} in {place?.name}</p>
        <p className="mt-1.5 max-w-[60ch] text-[0.96rem] leading-normal sm:mt-2 sm:text-base">{stay.summary}</p>
      </div>
      <div className="col-start-2 mt-2 md:col-start-auto md:mt-0 md:text-right"><StayPrice stay={stay} /></div>
      <SaveButton id={`stay:${stay.slug}`} name={stay.name} className="absolute top-4 -right-2 z-10 md:top-auto md:right-0 md:bottom-7" />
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
