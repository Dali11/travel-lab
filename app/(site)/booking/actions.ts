"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { emailCustomer } from "@/lib/booking-emails";
import { addEvent, bookingUrl, findBooking, findBookingWithKey, newToken, type Status } from "@/lib/bookings";
import { today } from "@/lib/dates";
import { sendEmail, teamInbox } from "@/lib/email";
import { clientIp, tooMany } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";
import { clean } from "@/lib/text";

export type LookupState = { error?: string; reference?: string; email?: string };

export async function lookUpBooking(_: LookupState, form: FormData): Promise<LookupState> {
  const reference = clean(form.get("reference"), 32).toUpperCase();
  const email = clean(form.get("email"), 254).toLowerCase();
  if (!reference || !email) return { error: "Enter both your reference and your email address.", reference, email };
  if (tooMany(`lookup:${clientIp(await headers())}`, 12, 15 * 60 * 1000)) return { error: "Too many tries. Wait 15 minutes, then try again.", reference, email };

  let url: string;
  try {
    const booking = await findBooking(reference);
    // One message for both cases, so this cannot be used to test references.
    if (!booking || booking.customerEmail !== email) {
      return { error: "No booking matches that reference and email address. Check both against your confirmation.", reference, email };
    }
    if (!booking.accessToken) {
      booking.accessToken = newToken();
      await getDb().update(bookings).set({ accessToken: booking.accessToken }).where(eq(bookings.id, booking.id));
    }
    url = bookingUrl(booking);
  } catch (error) {
    console.error("Booking lookup failed:", error instanceof Error ? error.message : error);
    return { error: "We could not look that up, because of a problem on our side. Try again in a few minutes.", reference, email };
  }
  redirect(url);
}

export type ResponseState = { error?: string; done?: string };

const RULES: Record<string, { from: Status[]; to: Status; summary: string; done: string; email: Parameters<typeof emailCustomer>[0] }> = {
  accept: { from: ["quoted"], to: "accepted", summary: "Accepted the quote", done: "Quote accepted. We will be in touch about payment and confirm your bookings.", email: "accepted" },
  change: { from: ["pending", "quoted"], to: "pending", summary: "Asked for a change", done: "Your change request is with us. We will come back to you with a new quote.", email: "changeAsked" },
  cancel: { from: ["pending", "quoted", "accepted"], to: "cancelled", summary: "Cancelled the request", done: "Your request is cancelled. There is nothing to pay.", email: "cancelledByCustomer" },
};

export async function respondToBooking(_: ResponseState, form: FormData): Promise<ResponseState> {
  const rule = RULES[clean(form.get("intent"), 20)];
  const message = clean(form.get("message"), 2000);
  const booking = await findBookingWithKey(clean(form.get("reference"), 32), clean(form.get("key"), 64));
  if (!booking || !rule) return { error: "This link is no longer valid. Use “Find my booking” to open it again." };
  if (rule === RULES.change && message.length < 5) return { error: "Tell us what you would like to change." };
  if (tooMany(`respond:${booking.id}`, 20, 60 * 60 * 1000)) return { error: "Too many changes in a short time. Try again in an hour." };
  if (rule === RULES.accept && booking.quoteExpires && booking.quoteExpires < today()) {
    return { error: "This quote has expired. Ask for a change and we will send a new one." };
  }

  // Only from the states the rule allows, checked in the same statement, so a
  // stale page cannot accept a quote that has since been withdrawn. An accept
  // must also match the price that was on screen.
  const shown = Number(clean(form.get("shown"), 12));
  const [updated] = await getDb()
    .update(bookings)
    .set({ status: rule.to, updatedAt: new Date() })
    .where(and(eq(bookings.id, booking.id), inArray(bookings.status, rule.from), ...(rule === RULES.accept ? [eq(bookings.finalTotalUsd, Number.isInteger(shown) ? shown : -1)] : [])))
    .returning();
  revalidatePath(`/booking/${booking.reference}`);
  if (!updated) return { error: "This booking has changed since you opened the page. Check the details below and try again." };

  await addEvent(booking.id, "customer", rule.summary, message || null);
  after(() => Promise.all([
    emailCustomer(rule.email, updated, message),
    sendEmail({
      to: teamInbox(), replyTo: booking.customerEmail,
      subject: `${booking.reference}: ${rule.summary.toLowerCase()}`,
      text: `${booking.customerName}: ${rule.summary.toLowerCase()}.\n\n${message}\n\n${SITE_URL}/admin/bookings/${booking.reference}`,
    }),
  ]));
  return { done: rule.done };
}
