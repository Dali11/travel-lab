import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { Photo, PhotoNote } from "@/components/ui/Photo";
import { photos } from "@/lib/catalog/photos";

export const metadata: Metadata = { title: "About", description: "What Travel Lab Malawi does, and how we price and describe trips in Malawi." };

export default function AboutPage() {
  return (
    <>
      <PageHead title="About Travel Lab Malawi"><p>We put together trips in Malawi: the rooms, the road between them, and the people who show you around when you get there.</p></PageHead>
      <div className="wrap mb-12"><div className="relative aspect-[3/2] overflow-hidden rounded-panel bg-shoal md:aspect-[5/2]"><Photo id="lake-fisher" sizes="(min-width: 1240px) 1180px, 100vw" priority /></div><PhotoNote id="lake-fisher" /></div>
      <div className="wrap grid max-w-[1240px] gap-12 md:grid-cols-3">
        <section><h2 className="title-3">One trip, one price</h2><p className="mt-2">Booking Malawi yourself means writing to several lodges, a driver and perhaps a pilot. We do that part, and you get a single quote to say yes or no to.</p></section>
        <section><h2 className="title-3">Plain about what we don’t know</h2><p className="mt-2">Prices here are estimates until we quote. Where we have no guide price, we say so. Where a photo is not of the place described, we say that too.</p></section>
        <section><h2 className="title-3">Independent places</h2><p className="mt-2">The lodges and guides on this site are separate businesses with their own terms. We book on your behalf and pass their conditions on in your quote.</p></section>
      </div>
      <div className="wrap mt-14">
        <div className="flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">See the trips</Link><Link href="/contact" className="link">Contact us</Link></div>
        <details className="mt-16 max-w-[760px] border-t border-line pt-5">
          <summary className="font-semibold">Photo and map credits</summary>
          <p className="mt-3">Photographs are from Pexels, used under the Pexels licence. The map is drawn from Natural Earth data.</p>
          <ul className="mt-3 grid gap-1 text-[0.96rem] sm:grid-cols-2">
            {Object.entries(photos).map(([id, p]) => <li key={id}><a className="link !font-normal" href={`https://www.pexels.com/photo/${p.pexelsId}/`}>{p.alt}</a></li>)}
          </ul>
        </details>
      </div>
    </>
  );
}
