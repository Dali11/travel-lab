import type { Metadata } from "next";
import Link from "next/link";
import { BookingSteps } from "@/components/home/BookingSteps";
import { PageHead } from "@/components/ui/PageHead";
import { faqs } from "@/lib/content";
import { getCatalog } from "@/lib/catalog/server";
import { exampleTrip } from "@/lib/catalog/view";

export const metadata: Metadata = { title: "How booking works", description: "From estimate to quote to confirmed trip, and what happens if you change or cancel." };

export const revalidate = 3600;

export default async function HowBookingWorks() {
  return (
    <>
      <PageHead title="How booking works"><p>You send a request, we send one quote for the whole trip, and nothing is booked until you say yes.</p></PageHead>
      <div className="wrap">
        <BookingSteps example={exampleTrip(await getCatalog())} headingLevel="h2" />
        <h2 className="title-2 mt-16">Questions people ask</h2>
        <div className="mt-6 max-w-[760px]">
          {faqs.map((f) => (
            <details key={f.q} className="group border-t border-line py-1 last:border-b">
              <summary className="flex list-none items-center justify-between gap-4 py-3.5 text-lg font-semibold [&::-webkit-details-marker]:hidden">{f.q}
                <svg width="14" height="9" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180"><path d="m1 1 5 5 5-5" /></svg>
              </summary>
              <p className="max-w-[64ch] pb-4">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">Choose a trip</Link><Link href="/contact" className="link">Ask something else</Link></div>
      </div>
    </>
  );
}
