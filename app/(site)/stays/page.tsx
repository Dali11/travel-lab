import type { Metadata } from "next";
import { StayBrowser } from "@/components/stays/StayBrowser";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";

export const metadata: Metadata = { title: "Places to stay", description: "Lodges, island camps and guesthouses across Malawi, with guide prices per night." };

export default async function StaysPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [raw, { stays, destinations }] = await Promise.all([searchParams, getCatalog()]);
  /** Anything in the address that is not a real choice counts as no choice. */
  const pick = (key: string, allowed: string[]) => allowed.find((value) => value === raw[key]) ?? "";
  const initial = {
    place: pick("place", destinations.map((d) => d.slug)),
    kind: pick("kind", stays.map((s) => s.kind)),
    budget: pick("budget", ["150", "350", "500"]),
    sort: pick("sort", ["price", "high"]),
  };
  return (
    <>
      <PageHead title="Places to stay">
        <p>Guide prices per adult sharing. We confirm the room and rate in your quote. Photos show the area, not the lodge, until a lodge sends its own.</p>
      </PageHead>
      <StayBrowser key={JSON.stringify(initial)} stays={stays} destinations={destinations} initial={initial} />
    </>
  );
}
