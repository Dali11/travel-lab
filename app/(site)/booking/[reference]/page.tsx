import type { Metadata } from "next";
import Link from "next/link";
import { BookedTrip } from "@/components/booking/BookedTrip";
import { EstimateLines } from "@/components/booking/EstimateLines";
import { LookupForm } from "@/components/booking/LookupForm";
import { RespondPanel } from "@/components/booking/RespondPanel";
import { Timeline } from "@/components/booking/Timeline";
import { PageHead } from "@/components/ui/PageHead";
import { Price } from "@/components/ui/SiteState";
import { asStatus, eventsFor, findBookingWithKey, readSnapshot, statusLabel, type Status } from "@/lib/bookings";
import { addDays, formatDate, today } from "@/lib/dates";
import { isEmailConfigured } from "@/lib/email";

export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false } };

const PATH: Status[] = ["pending", "quoted", "accepted", "confirmed"];
const explain: Record<Status, string> = {
  pending: "We are checking rooms, transport and prices for your dates. Your quote will appear on this page.",
  quoted: "Read the quote below. You can accept it, ask for a change or cancel.",
  accepted: "We are confirming each booking and will contact you about payment.",
  confirmed: "Everything is booked. Keep this page for your dates and places.",
  completed: "We hope it was a good one. Thank you for travelling with us.",
  cancelled: "This request is closed. You are welcome to start a new one at any time.",
};

type Props = { params: Promise<{ reference: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function BookingPage({ params, searchParams }: Props) {
  const [{ reference }, search] = await Promise.all([params, searchParams]);
  const key = typeof search.key === "string" ? search.key : "";
  const booking = key ? await findBookingWithKey(reference, key) : null;

  if (!booking) {
    return (
      <>
        <PageHead title="Open your booking"><p>This link is incomplete or no longer valid. Enter your reference and email address to open your booking.</p></PageHead>
        <div className="wrap"><LookupForm /></div>
      </>
    );
  }

  const status = asStatus(booking.status);
  const events = await eventsFor(booking.id);
  const snapshot = readSnapshot(booking);
  const step = PATH.indexOf(status);
  const expired = Boolean(booking.quoteExpires && booking.quoteExpires < today());
  const hasQuote = booking.finalTotalUsd !== null && status !== "pending";

  return (
    <div className="wrap pt-10 md:pt-14">
      {search.new === "1" && status === "pending" && (
        <div role="status" className="mb-10 rounded-panel bg-reef p-6 text-white sm:p-8">
          <p className="text-[1.5rem] font-bold [font-stretch:110%]">Your request is with us</p>
          <p className="mt-2 max-w-[62ch]">Your reference is <strong>{booking.reference}</strong>. {isEmailConfigured() ? `We are emailing a link to this page to ${booking.customerEmail}. If it does not arrive, check your spam folder.` : "Save this page or write the reference down. You can return with it and your email address."}</p>
        </div>
      )}
      <p className="text-slate">Booking {booking.reference}</p>
      <h1 className="title-1 mt-1">{statusLabel[status]}</h1>
      <p className="mt-4 max-w-[60ch] text-lg">{explain[status]}</p>

      {step >= 0 && (
        <ol className="mt-8 grid max-w-[820px] grid-cols-4 gap-2" aria-label="Progress">
          {PATH.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-[0.9rem] leading-snug sm:text-[0.96rem] ${i <= step ? "border-reef font-semibold" : "border-line text-slate"}`}>{statusLabel[s]}</li>)}
        </ol>
      )}

      <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid content-start gap-12">
          {hasQuote && (
            <section className="panel p-5 sm:p-7">
              <h2 className="title-3">Your quote</h2>
              <p className="mt-2 text-[2.2rem] leading-tight font-bold [font-stretch:110%]">${booking.finalTotalUsd!.toLocaleString("en-US")}</p>
              <p className="text-slate">for {booking.travellerCount} {booking.travellerCount === 1 ? "person" : "people"}, in US dollars</p>
              {booking.quoteMessage && <p className="mt-4 whitespace-pre-wrap break-words">{booking.quoteMessage}</p>}
              {booking.quoteExpires && status === "quoted" && <p className="mt-4 font-semibold">{expired ? `This quote expired on ${formatDate(booking.quoteExpires)}. Ask for a change to get a new one.` : `Valid until ${formatDate(booking.quoteExpires)}.`}</p>}
            </section>
          )}
          {!["confirmed", "completed", "cancelled"].includes(status) && <RespondPanel reference={booking.reference} accessKey={key} status={status} quoted={booking.finalTotalUsd} expired={expired} />}
          {status === "confirmed" && <p>To change or cancel a confirmed trip, <Link href="/contact" className="link">contact us</Link> with your reference.</p>}
          {status === "cancelled" && <p><Link href="/trips" className="btn btn-go">Start a new trip</Link></p>}
          <section>
            <h2 className="title-2">Your trip</h2>
            <p className="mt-2 mb-5">{formatDate(booking.startDate)} to {formatDate(addDays(booking.startDate, booking.tripDurationDays - 1))}</p>
            <BookedTrip booking={booking} />
          </section>
          <section><h2 className="title-2 mb-5">What has happened so far</h2><Timeline events={events} customerName={booking.customerName} /></section>
        </div>
        <aside className="grid content-start gap-6">
          {snapshot && !hasQuote && (
            <div className="panel p-5 sm:p-6">
              <p className="text-slate">Your estimate</p>
              <p className="text-[1.8rem] leading-tight font-bold"><Price usd={snapshot.estimate.total} /></p>
              <div className="mt-4 border-t border-line pt-4"><EstimateLines estimate={snapshot.estimate} /></div>
            </div>
          )}
          <div className="panel p-5 sm:p-6">
            <h2 className="text-base">Your details</h2>
            <p className="mt-2 break-words">{booking.customerName}<br />{booking.customerEmail}<br />{booking.customerPhone}</p>
            {booking.customerNotes && <><h3 className="mt-4 text-base">Your notes</h3><p className="mt-1 whitespace-pre-wrap break-words">{booking.customerNotes}</p></>}
          </div>
        </aside>
      </div>
    </div>
  );
}
