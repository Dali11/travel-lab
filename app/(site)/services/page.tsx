import type { Metadata } from "next";
import Link from "next/link";
import { ServiceTickets } from "@/components/services/ServiceTickets";
import { PageHead } from "@/components/ui/PageHead";
import { Photo, PhotoNote } from "@/components/ui/Photo";
import { services } from "@/lib/services";

export const metadata: Metadata = { title: "Travel services", description: "Air tickets, visa help, airport transfers and travel courses from Travel Lab Malawi." };

export default function ServicesPage() {
  return (
    <>
      <PageHead title="Travel services"><p>Alongside trips in Malawi, we help with the parts around them. Tell us what you need and we reply with a price.</p></PageHead>
      <div className="wrap">
        <ServiceTickets />
        <section className="mt-20 grid items-center gap-x-14 gap-y-8 lg:grid-cols-2">
          <div>
            <h2 className="title-2">What to tell us</h2>
            <dl className="mt-6">
              {services.map((s) => (
                <div key={s.topic} className="border-t border-line py-4 sm:grid sm:grid-cols-[200px_1fr] sm:gap-6">
                  <dt className="font-semibold">{s.name}</dt><dd>{s.tell}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-panel bg-shoal"><Photo id="lake-boats" sizes="(min-width: 1024px) 560px, 100vw" /></div>
            <PhotoNote id="lake-boats" />
          </div>
        </section>
        <section className="mt-20 rounded-panel bg-shoal p-6 md:p-10">
          <h2 className="title-2">Coming for a holiday?</h2>
          <p className="mt-3 max-w-[58ch] text-lg">Choose a trip first, then mention flights, visas or transfers in your notes. We answer everything together.</p>
          <div className="mt-6 flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">See ready-made trips</Link><Link href="/plan" className="link">Plan your own</Link></div>
        </section>
      </div>
    </>
  );
}
