import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookedTrip } from "@/components/booking/BookedTrip";
import { EstimateLines } from "@/components/booking/EstimateLines";
import { Timeline } from "@/components/booking/Timeline";
import { Photo } from "@/components/ui/Photo";
import { requireAdmin } from "@/lib/auth";
import { asStatus, bookingUrl, eventsFor, findBooking, readSnapshot } from "@/lib/bookings";
import { addDays, countdown, formatDate, today } from "@/lib/dates";
import { ActionForm } from "../../ActionForm";
import { addNote, moveBooking, savePayment, sendQuote } from "../../actions";
import { CopyLink } from "../../CopyLink";
import { StatusTag } from "../../StatusTag";
import { tripPhoto } from "../../trip";

type Props = { params: Promise<{ reference: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).reference };
}

export default async function AdminBookingPage({ params }: Props) {
  await requireAdmin();
  const booking = await findBooking((await params).reference);
  if (!booking) notFound();
  const events = await eventsFor(booking.id);
  const status = asStatus(booking.status);
  const snapshot = readSnapshot(booking);
  const quoting = status === "pending" || status === "quoted";
  const reference = <input type="hidden" name="reference" value={booking.reference} />;
  const move = (intent: string) => <>{reference}<input type="hidden" name="intent" value={intent} /></>;
  const phone = booking.customerPhone.replace(/[^+\d]/g, "");
  const lastChange = [...events].reverse().find((e) => e.actor === "customer" && e.message);

  return (
    <>
      <p><Link href="/admin" className="link">All bookings</Link></p>
      <div className="relative mt-4 overflow-hidden rounded-panel bg-deep text-white">
        <Photo id={tripPhoto(booking)} decorative priority sizes="(min-width: 1240px) 1180px, 100vw" />
        <div className="relative flex min-h-60 flex-col justify-end bg-gradient-to-t from-deep via-deep/75 to-deep/10 p-5 pt-20 sm:p-7">
          <div><StatusTag status={status} /></div>
          <h1 className="title-2 mt-3 break-words">{booking.customerName}</h1>
          <p className="mt-1">{formatDate(booking.startDate)}, {booking.travellerCount} {booking.travellerCount === 1 ? "person" : "people"}{["completed", "cancelled"].includes(status) ? "" : `. ${countdown(booking.startDate)}.`}</p>
          <p className="text-[0.94rem] text-white/85">{booking.reference}, sent {formatDate(booking.createdAt.toISOString().slice(0, 10))}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:flex">
        <a className="btn btn-plain !px-3" href={`tel:${phone}`}>Call</a>
        <a className="btn btn-plain !px-3" href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn btn-plain !px-3" href={`mailto:${booking.customerEmail}?subject=${encodeURIComponent(booking.reference)}`}>Email</a>
      </div>

      <div className="mt-6 grid gap-x-12 gap-y-10 md:mt-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="grid content-start gap-10">
          {status === "pending" && lastChange && <section className="rounded-panel bg-shoal p-5"><h2 className="title-3">The customer asked for a change</h2><p className="mt-2 whitespace-pre-wrap break-words">{lastChange.message}</p></section>}
          {quoting && (
            <section className="panel p-5 sm:p-6">
              <h2 className="title-3">{status === "quoted" ? "Revise the quote" : "Send a quote"}</h2>
              <ActionForm action={sendQuote} className="mt-4 grid gap-4" key={`${booking.finalTotalUsd}-${status}`}>
                {reference}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="field"><span className="label">Total for the group, US dollars</span><input name="total" inputMode="numeric" required defaultValue={booking.finalTotalUsd ?? ""} className="input" />{snapshot && <span className="hint mt-1 block">The customer saw ${snapshot.estimate.total.toLocaleString("en-US")}{snapshot.estimate.unpriced > 0 && `, plus ${snapshot.estimate.unpriced} to price`}.</span>}</label>
                  <label className="field"><span className="label">Valid until (optional)</span><input name="expires" type="date" min={today()} defaultValue={booking.quoteExpires ?? ""} className="input" /></label>
                </div>
                <label className="field"><span className="label">Message to the customer</span><textarea name="message" rows={7} maxLength={4000} defaultValue={booking.quoteMessage ?? ""} placeholder="What the price includes, how and when to pay, and the cancellation terms" className="input" /></label>
                <button className="btn btn-go sm:justify-self-start">{status === "quoted" ? "Send the revised quote" : "Send quote"}</button>
              </ActionForm>
            </section>
          )}
          {status === "accepted" && (
            <section className="panel p-5 sm:p-6">
              <h2 className="title-3">The customer accepted ${booking.finalTotalUsd?.toLocaleString("en-US")}</h2>
              <p className="mt-2">Book each lodge and transfer, arrange payment, then confirm the trip here.</p>
              <ActionForm action={moveBooking} className="mt-4 grid gap-4">{move("confirm")}<label className="field"><span className="label">Message to the customer (optional)</span><textarea name="message" rows={4} maxLength={2000} className="input" /></label><button className="btn btn-go sm:justify-self-start">Confirm the trip</button></ActionForm>
            </section>
          )}
          {status === "confirmed" && <section className="panel p-5 sm:p-6"><h2 className="title-3">Trip confirmed for ${booking.finalTotalUsd?.toLocaleString("en-US")}</h2><ActionForm action={moveBooking} className="mt-4 grid justify-items-start gap-3">{move("complete")}<button className="btn btn-plain">Mark as completed</button></ActionForm></section>}
          {status === "cancelled" && <section className="panel p-5 sm:p-6"><h2 className="title-3">This booking is cancelled</h2><ActionForm action={moveBooking} className="mt-4 grid justify-items-start gap-3">{move("reopen")}<button className="btn btn-plain">Reopen it</button></ActionForm></section>}

          <section>
            <h2 className="title-3">Trip</h2>
            <p className="mt-1 mb-4">{formatDate(booking.startDate)} to {formatDate(addDays(booking.startDate, booking.tripDurationDays - 1))}, {snapshot ? `${snapshot.draft.adults} ${snapshot.draft.adults === 1 ? "adult" : "adults"}, ${snapshot.draft.children} ${snapshot.draft.children === 1 ? "child" : "children"}` : `${booking.travellerCount} travellers`}</p>
            <BookedTrip booking={booking} />
            {booking.customerNotes && <><h3 className="mt-5 text-base">Customer notes</h3><p className="mt-1 whitespace-pre-wrap break-words">{booking.customerNotes}</p></>}
          </section>
          <section><h2 className="title-3 mb-4">History</h2><Timeline events={events} customerName={booking.customerName} forTeam /></section>
        </div>

        <aside className="grid content-start gap-6">
          <section className="panel p-5"><h2 className="text-base">Contact</h2><p className="mt-2 grid justify-items-start gap-1 break-all"><a className="link" href={`mailto:${booking.customerEmail}?subject=${encodeURIComponent(booking.reference)}`}>{booking.customerEmail}</a><a className="link" href={`tel:${phone}`}>{booking.customerPhone}</a></p>
            {booking.accessToken && <div className="mt-4"><CopyLink url={bookingUrl(booking, true)} /></div>}
          </section>
          {snapshot && <section className="panel p-5"><h2 className="text-base">Estimate the customer saw</h2><p className="text-[1.6rem] font-bold">${snapshot.estimate.total.toLocaleString("en-US")}</p>{snapshot.estimate.unpriced > 0 && <p className="text-slate">plus {snapshot.estimate.unpriced} to price</p>}<div className="mt-3 border-t border-line pt-3"><EstimateLines estimate={snapshot.estimate} /></div></section>}
          <section className="panel p-5"><ActionForm action={savePayment} className="grid gap-3">{reference}<label className="field"><span className="label">Payment</span><select name="payment" defaultValue={booking.paymentStatus} className="input"><option value="unpaid">Not paid</option><option value="deposit">Deposit paid</option><option value="paid">Paid in full</option><option value="refunded">Refunded</option></select></label><label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="notify" value="1" defaultChecked className="size-5 accent-[var(--color-water)]" />Email the customer about it</label><button className="btn btn-plain btn-small justify-self-start">Save payment</button></ActionForm></section>
          <section className="panel p-5"><ActionForm action={addNote} className="grid gap-3" clearAfter>{reference}<label className="field"><span className="label">Private note</span><textarea name="note" rows={3} maxLength={4000} className="input" /></label><button className="btn btn-plain btn-small justify-self-start">Add note</button></ActionForm></section>
          {!["cancelled", "completed"].includes(status) && <section><ActionForm action={moveBooking} className="grid justify-items-start gap-3" confirm="Cancel this booking? The customer will see it as cancelled.">{move("cancel")}<button className="link !text-alert">Cancel this booking</button></ActionForm></section>}
        </aside>
      </div>
    </>
  );
}
