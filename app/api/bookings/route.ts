import { after, NextResponse } from "next/server";
import { getDb } from "@/db";
import { booking_events, bookings } from "@/db/schema";
import { bookingUrl, newReference, newToken, type BookingSnapshot } from "@/lib/bookings";
import { getCatalog } from "@/lib/catalog/server";
import { formatDate, monthOf, MONTHS } from "@/lib/dates";
import { MAX_NIGHTS, parseDraft } from "@/lib/draft";
import { sendEmail, teamInbox } from "@/lib/email";
import { estimate, money } from "@/lib/pricing";
import { clientIp, tooMany } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";
import { clean, isEmail, isPhone } from "@/lib/text";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 32_000) return fail("This request is too large to send. Shorten your notes and try again.", 413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return fail("The request could not be read. Reload the page and try again.");
  }

  // A field people never see. Only scripts fill it in.
  if (clean(body.website, 100)) return fail("The request could not be read. Reload the page and try again.");

  const name = clean(body.name, 160);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 40);
  const notes = clean(body.notes, 2000);
  if (name.length < 2) return fail("Enter your full name.");
  if (!isEmail(email)) return fail("Enter an email address we can send the quote to.");
  if (!isPhone(phone)) return fail("Enter a phone number, including the country code.");

  const catalog = await getCatalog();
  const draft = parseDraft(body.draft, catalog);
  if (!draft || draft.stops.length === 0) return fail("Add at least one stop to your trip first.");
  if (!draft.startDate) return fail("Choose a start date that is today or later.");

  const priced = estimate(draft, catalog);
  if (priced.nights > MAX_NIGHTS) return fail(`Trips can be up to ${MAX_NIGHTS} nights. Shorten yours, or contact us about a longer one.`);

  if (tooMany(`booking:${clientIp(request.headers)}`, 6, 60 * 60 * 1000)) {
    return fail("Too many requests from your connection. Try again in an hour.", 429);
  }

  const snapshot: BookingSnapshot = {
    version: 2,
    draft,
    estimate: priced,
    stops: draft.stops.map((stop) => ({
      place: catalog.destinations.find((d) => d.slug === stop.destination)!.name,
      stay: catalog.stays.find((s) => s.slug === stop.stay)?.name ?? null,
      nights: stop.nights,
      activities: stop.activities.map((slug) => catalog.activities.find((a) => a.slug === slug)!.name),
    })),
  };

  try {
    const booking = await getDb().transaction(async (tx) => {
      const [row] = await tx
        .insert(bookings)
        .values({
          reference: newReference(),
          accessToken: newToken(),
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          customerNotes: notes || null,
          startDate: draft.startDate,
          travellerCount: draft.adults + draft.children,
          tripDurationDays: priced.nights + 1,
          travelMonth: MONTHS[monthOf(draft.startDate) - 1],
          interests: [],
          itinerary: snapshot,
          estimatedTotalUsd: priced.total,
        })
        .returning();
      await tx.insert(booking_events).values({ bookingId: row.id, actor: "customer", summary: "Sent the booking request" });
      return row;
    });

    after(async () => {
      const route = snapshot.stops.map((s) => `${s.place} (${s.nights})`).join(", ");
      await Promise.all([
        sendEmail({
          to: email,
          subject: `We have your trip request, ${booking.reference}`,
          text: `Hello ${name},\n\nWe have your request for a trip starting ${formatDate(draft.startDate)}: ${route}.\n\nNext, we check rooms and prices, then send you a quote. Nothing is booked and nothing is due until you accept it.\n\nFollow your booking here:\n${bookingUrl(booking, true)}`,
        }),
        sendEmail({
          to: teamInbox(),
          replyTo: email,
          subject: `New trip request ${booking.reference}: ${name}`,
          text: `${name}, ${email}, ${phone}\n${formatDate(draft.startDate)}, ${priced.nights} nights, ${draft.adults} adults, ${draft.children} children\n${route}\nEstimate ${money(priced.total)}${priced.unpriced ? ` plus ${priced.unpriced} unpriced` : ""}\n\n${notes || "No notes."}\n\n${SITE_URL}/admin/bookings/${booking.reference}`,
        }),
      ]);
    });

    return NextResponse.json({ reference: booking.reference, url: bookingUrl(booking) }, { status: 201 });
  } catch (error) {
    console.error("Booking could not be saved:", error instanceof Error ? error.message : error);
    return fail("Your request was not saved, because of a problem on our side. Your trip is still here, so try again in a few minutes.", 500);
  }
}
