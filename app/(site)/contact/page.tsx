import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";
import { getSettings } from "@/lib/catalog/server";
import { ContactForm } from "./ContactForm";
import { TOPICS } from "./topics";

export const metadata: Metadata = { title: "Contact", description: "Ask Travel Lab Malawi about a trip to Malawi or an existing booking." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  const { contactEmail, contactPhone, whatsapp } = await getSettings();
  return (
    <>
      <PageHead title="Contact us"><p>Ask about a route, a group, or anything the site does not answer.</p></PageHead>
      <div className="wrap grid gap-14 md:grid-cols-[minmax(0,560px)_1fr]">
        <ContactForm key={String(topic)} topic={TOPICS.find((t) => t === topic)} />
        <div className="grid content-start gap-8">
          {(contactEmail || contactPhone || whatsapp) && (
            <div><h2 className="title-3">Reach us directly</h2>
              <div className="mt-2 grid justify-items-start gap-1.5">
                {contactEmail && <a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
                {contactPhone && <a className="link" href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}>{contactPhone}</a>}
                {whatsapp && <a className="link" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>Message us on WhatsApp</a>}
              </div>
            </div>
          )}
          <div><h2 className="title-3">Already booked?</h2><p className="mt-2 max-w-[44ch]">Your booking page is the quickest way to see where things stand or ask for a change.</p><p className="mt-2"><Link href="/booking" className="link">Find my booking</Link></p></div>
          <div><h2 className="title-3">Common questions</h2><p className="mt-2 max-w-[44ch]">Payment, changes and cancellations are covered on one page.</p><p className="mt-2"><Link href="/how-booking-works" className="link">How booking works</Link></p></div>
        </div>
      </div>
    </>
  );
}
