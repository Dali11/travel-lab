import type { Metadata } from "next";
import { StayRow } from "@/components/stays/StayRow";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";

export const metadata: Metadata = { title: "Places to stay", description: "Lodges, island camps and guesthouses across Malawi, with guide prices per night." };

const BUDGETS = { "150": "Up to $150", "350": "Up to $350", "500": "Up to $500" } as const;

export default async function StaysPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const get = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string) : "");
  const catalog = await getCatalog();
  const place = catalog.destinations.find((d) => d.slug === get("place"));
  const budget = get("budget") in BUDGETS ? Number(get("budget")) : 0;
  const sort = get("sort") === "price" ? "price" : "place";
  const order = catalog.destinations.map((d) => d.slug);

  const stays = catalog.stays
    .filter((s) => !place || s.destination === place.slug)
    .filter((s) => !budget || (s.rate !== null && s.rate.low <= budget))
    .sort((a, b) => (sort === "price" ? (a.rate?.low ?? Infinity) - (b.rate?.low ?? Infinity) : order.indexOf(a.destination) - order.indexOf(b.destination)));
  const withStays = catalog.destinations.filter((d) => catalog.stays.some((s) => s.destination === d.slug));

  return (
    <>
      <PageHead title="Places to stay">
        <p>Independent lodges, camps and guesthouses. Prices are guide rates, and we confirm the room and the exact rate in your quote. Until a lodge sends us its own pictures, photos show the kind of place it is in, not the lodge.</p>
      </PageHead>
      <div className="border-y border-line bg-shoal">
        <form className="wrap grid items-end gap-3 py-6 sm:grid-cols-[1.4fr_1fr_1fr_auto]" key={JSON.stringify(raw)}>
          <label className="field"><span className="label">Where</span>
            <select name="place" defaultValue={place?.slug ?? ""} className="input"><option value="">All of Malawi</option>{withStays.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select>
          </label>
          <label className="field"><span className="label">Price per adult, per night</span>
            <select name="budget" defaultValue={budget || ""} className="input"><option value="">Any price</option>{Object.entries(BUDGETS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label className="field"><span className="label">Sort by</span>
            <select name="sort" defaultValue={sort} className="input"><option value="place">Place</option><option value="price">Lowest price</option></select>
          </label>
          <button className="btn btn-plain">Show stays</button>
        </form>
      </div>
      <div className="wrap mt-10">
        <h2 className="mb-6 text-lg">{stays.length} {stays.length === 1 ? "stay" : "stays"}{place && ` in ${place.name}`}</h2>
        {stays.map((stay) => <StayRow key={stay.slug} stay={stay} destinations={catalog.destinations} />)}
        {stays.length === 0 && <p className="border-t border-line py-8">Nothing here fits that budget. Raise the price, or look in another place.</p>}
      </div>
    </>
  );
}
