import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/SiteState";
import { getCatalog } from "@/lib/catalog/server";
import { interestLabels } from "@/lib/catalog/view";
import type { Interest } from "@/lib/catalog/types";

export const metadata: Metadata = { title: "Activities", description: "Boat safaris, guided walks, snorkelling, tea tastings and cultural visits in Malawi." };

export default async function ActivitiesPage({ searchParams }: { searchParams: Promise<{ type?: string | string[] }> }) {
  const { type } = await searchParams;
  const catalog = await getCatalog();
  const used = (Object.keys(interestLabels) as Interest[]).filter((i) => catalog.activities.some((a) => a.interests.includes(i)));
  const current = used.find((i) => i === type);
  const list = catalog.activities.filter((a) => !current || a.interests.includes(current));
  const pill = "rounded-ctl px-4 py-2.5 font-medium bg-shoal hover:bg-line aria-[current=true]:bg-water aria-[current=true]:text-white";
  return (
    <>
      <PageHead title="Activities"><p>Add any of these to your trip. We arrange the guide, the time and the transport around where you are staying.</p></PageHead>
      <div className="wrap">
        <nav aria-label="Filter activities" className="flex flex-wrap gap-2">
          <Link href="/activities" scroll={false} aria-current={!current} className={pill}>All</Link>
          {used.map((i) => <Link key={i} href={`/activities?type=${i}`} scroll={false} aria-current={current === i} className={pill}>{interestLabels[i]}</Link>)}
        </nav>
        <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <li key={a.slug} className="group relative">
              <div className="relative aspect-[3/2] overflow-hidden rounded-ctl bg-shoal"><Photo id={a.photo} sizes="(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw" decorative /></div>
              <h2 className="title-3 mt-4"><Link href={`/activities/${a.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{a.name}</Link></h2>
              <p className="mt-1">{a.summary}</p>
              <p className="mt-2 text-[0.96rem] text-slate">About {a.hours} hours. {a.price === null ? "Priced in your quote." : <>From <Price usd={a.price} /> per person.</>}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
