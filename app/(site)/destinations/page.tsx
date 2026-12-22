import type { Metadata } from "next";
import Link from "next/link";
import { MapExplorer } from "@/components/explore/MapExplorer";
import { PageHead } from "@/components/ui/PageHead";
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
      <section className="on-dark relative isolate overflow-clip py-12 text-white md:py-16"><div className="wrap"><h2 className="sr-only">Map</h2><MapExplorer destinations={destinations} tour={tourOf(catalog)} /></div></section>
      <div className="wrap mt-16 grid gap-12 lg:grid-cols-3">
        {(["North", "Central", "South"] as const).map((region) => (
          <section key={region}>
            <h2 className="title-2">{region}</h2>
            <ul className="mt-5">
              {destinations.filter((d) => d.region === region).map((d) => (
                <li key={d.slug} className="border-t border-line py-4"><Link href={`/destinations/${d.slug}`} className="link text-lg">{d.name}</Link><p className="mt-1">{d.summary}</p></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
