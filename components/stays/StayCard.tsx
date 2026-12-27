import Image from "next/image";
import Link from "next/link";
import { SaveButton } from "@/components/saved/SaveButton";
import { Photo } from "@/components/ui/Photo";
import type { Destination, Stay } from "@/lib/catalog/types";
import { StayPrice } from "./StayRow";

/** A stay as a card, for the home page. Shows the surroundings until there is a picture of the property. */
export function StayCard({ stay, destinations }: { stay: Stay; destinations: Destination[] }) {
  const sizes = "(min-width: 1024px) 280px, (min-width: 640px) 44vw, 78vw";
  return (
    <article className="group relative">
      <div className="zoom relative aspect-[4/5] overflow-hidden rounded-panel bg-shoal">
        {stay.imageUrl ? <Image src={stay.imageUrl} alt="" fill sizes={sizes} className="object-cover" unoptimized /> : <Photo id={stay.photo} sizes={sizes} decorative />}
      </div>
      <SaveButton id={`stay:${stay.slug}`} name={stay.name} onPhoto className="absolute top-3 right-3 z-10" />
      <h3 className="display mt-4 text-[1.6rem]"><Link href={`/stays/${stay.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{stay.name}</Link></h3>
      <p className="mt-1.5 font-medium text-water">{stay.kind} in {destinations.find((d) => d.slug === stay.destination)?.name}</p>
      <div className="mt-2"><StayPrice stay={stay} /></div>
    </article>
  );
}
