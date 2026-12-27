import type { Metadata } from "next";
import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { PageHead } from "@/components/ui/PageHead";
import { Photo } from "@/components/ui/Photo";
import { getCatalog } from "@/lib/catalog/server";
import { tourOf } from "@/lib/catalog/view";

export const metadata: Metadata = { title: "Destinations", description: "Where to go in Malawi: the lake, the parks, the highlands and the towns, on one map." };
export const revalidate = 3600;

export default async function DestinationsPage() {
  const catalog = await getCatalog();
  const { destinations } = catalog;
  return (
    <>
      <PageHead title="Where to go in Malawi"><p>The country is long and narrow, with the lake down one side. Most trips cover the south, the lake or the north, not all three.</p></PageHead>
      <section className="on-dark relative isolate overflow-clip bg-deep py-12 text-white md:py-16"><div className="wrap"><h2 className="sr-only">Map</h2><MapExplorer destinations={destinations} tour={tourOf(catalog)} /></div></section>
      <div className="wrap mt-16 grid gap-12 lg:grid-cols-3">
        {(["North", "Central", "South"] as const).map((region) => (
          <section key={region}>
            <h2 className="title-2">{region}</h2>
            <ul className="mt-5">
              {destinations.filter((d) => d.region === region).map((d) => (
                <li key={d.slug} className="group relative grid grid-cols-[96px_1fr] gap-4 border-t border-line py-4">
                  <div className="zoom relative aspect-square self-start overflow-hidden rounded-ctl bg-shoal"><Photo id={d.photo} sizes="140px" decorative /></div>
                  <div>
                    <h3 className="text-lg"><Link href={`/destinations/${d.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{d.name}</Link></h3>
                    <p className="mt-1 text-[0.96rem] leading-normal">{d.summary}</p>
                    <p className="mt-1 text-[0.94rem] text-slate">{d.suggestedNights[0] === d.suggestedNights[1] ? d.suggestedNights[0] : `${d.suggestedNights[0]} to ${d.suggestedNights[1]}`} {d.suggestedNights[1] === 1 ? "night" : "nights"}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
