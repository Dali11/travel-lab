"use server";

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getDb } from "@/db";
import { app_settings, bookings, catalog_overrides, enquiries, users } from "@/db/schema";
import { requireAdmin, startSession } from "@/lib/auth";
import { emailCustomer } from "@/lib/booking-emails";
import { addEvent, findBooking, newToken, type Status } from "@/lib/bookings";
import { activities } from "@/lib/catalog/activities";
import { defaultRates } from "@/lib/catalog/settings";
import { stays } from "@/lib/catalog/stays";
import { isDate, today } from "@/lib/dates";
import { isEmailConfigured } from "@/lib/email";
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "@/lib/password";
import { clean, isEmail, isPhone } from "@/lib/text";

export type ActionState = { error?: string; done?: string };

/** Blank is null. Anything that is not a whole number in range is undefined. */
function dollars(value: FormDataEntryValue | null, max = 1_000_000): number | null | undefined {
  const text = clean(value, 20).replace(/[$,\s]/g, "");
  if (text === "") return null;
  const n = Number(text);
  return /^\d+$/.test(text) && n <= max ? n : undefined;
}

const refresh = (reference: string) => {
  revalidatePath("/admin", "layout");
  revalidatePath(`/booking/${reference}`);
};
const emailed = (email: string) => (isEmailConfigured() ? `An email is on its way to ${email}.` : "Email is not set up, so send the customer their booking link yourself.");

export async function sendQuote(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const booking = await findBooking(clean(form.get("reference"), 32));
  if (!booking) return { error: "This booking no longer exists." };
  const total = dollars(form.get("total"));
  const message = clean(form.get("message"), 4000);
  const expires = clean(form.get("expires"), 10);
  if (!total) return { error: "Enter the total price as a whole number of US dollars." };
  if (expires && (!isDate(expires) || expires < today())) return { error: "Choose an expiry date that is today or later, or leave it empty." };

  const token = booking.accessToken ?? newToken();
  const [updated] = await getDb()
    .update(bookings)
    .set({ finalTotalUsd: total, quoteMessage: message || null, quoteExpires: expires || null, status: "quoted", accessToken: token, updatedAt: new Date() })
    .where(and(eq(bookings.id, booking.id), inArray(bookings.status, ["pending", "quoted"])))
    .returning();
  if (!updated) return { error: "This booking has moved on, so a new quote cannot be sent. Reload the page." };
  await addEvent(booking.id, "team", `Sent a quote for $${total.toLocaleString("en-US")}`, message || null);
  after(() => emailCustomer("quoted", updated, message));
  refresh(booking.reference);
  return { done: `Quote saved and shown on the customer's booking page. ${emailed(booking.customerEmail)}` };
}

const MOVES: Record<string, { from: Status[]; to: Status; summary: string; email?: Parameters<typeof emailCustomer>[0] }> = {
  confirm: { from: ["accepted"], to: "confirmed", summary: "Confirmed the trip", email: "confirmed" },
  complete: { from: ["confirmed"], to: "completed", summary: "Marked the trip as completed" },
  cancel: { from: ["pending", "quoted", "accepted", "confirmed"], to: "cancelled", summary: "Cancelled the booking", email: "cancelledByTeam" },
  reopen: { from: ["cancelled"], to: "pending", summary: "Reopened the booking", email: "reopened" },
};

export async function moveBooking(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const intent = clean(form.get("intent"), 20);
  const move = Object.hasOwn(MOVES, intent) ? MOVES[intent] : null;
  const booking = await findBooking(clean(form.get("reference"), 32));
  if (!booking || !move) return { error: "This booking no longer exists." };
  const message = clean(form.get("message"), 2000);
  const [updated] = await getDb()
    .update(bookings)
    .set({ status: move.to, supplierConfirmed: move.to === "confirmed" || move.to === "completed", updatedAt: new Date() })
    .where(and(eq(bookings.id, booking.id), inArray(bookings.status, move.from)))
    .returning();
  if (!updated) return { error: "This booking has changed since you opened it. Reload the page." };
  await addEvent(booking.id, "team", move.summary, message || null);
  const { email } = move;
  if (email) after(() => emailCustomer(email, updated, message));
  refresh(booking.reference);
  return { done: `${move.summary}. ${email ? emailed(booking.customerEmail) : ""}` };
}

const PAYMENTS = ["unpaid", "deposit", "paid", "refunded"];

export async function savePayment(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const booking = await findBooking(clean(form.get("reference"), 32));
  const payment = clean(form.get("payment"), 20);
  if (!booking || !PAYMENTS.includes(payment)) return { error: "Choose a payment status." };
  const [updated] = await getDb()
    .update(bookings)
    .set({ paymentStatus: payment, updatedAt: new Date() })
    .where(and(eq(bookings.id, booking.id), ne(bookings.paymentStatus, payment)))
    .returning();
  if (updated) {
    await addEvent(booking.id, "team", `Set payment to ${payment}`, null, true);
  }
  refresh(booking.reference);
  // Only when the status changed, so saving twice does not email twice.
  if (updated && form.get("notify") === "1" && (payment === "deposit" || payment === "paid" || payment === "refunded")) {
    after(() => emailCustomer(payment, updated));
    return { done: `Payment status saved. ${emailed(booking.customerEmail)}` };
  }
  return { done: "Payment status saved." };
}

export async function addNote(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const booking = await findBooking(clean(form.get("reference"), 32));
  const note = clean(form.get("note"), 4000);
  if (!booking) return { error: "This booking no longer exists." };
  if (!note) return { error: "Write the note first." };
  await addEvent(booking.id, "team", "Added a note", note, true);
  refresh(booking.reference);
  return { done: "Note added." };
}

export async function setEnquiryHandled(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return { error: "This message no longer exists." };
  await getDb().update(enquiries).set({ handled: form.get("handled") === "1" }).where(eq(enquiries.id, id));
  revalidatePath("/admin", "layout");
  return {};
}

export async function savePrice(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const kind = clean(form.get("kind"), 20);
  const slug = clean(form.get("slug"), 120);
  const known = kind === "stay" ? stays.some((s) => s.slug === slug) : kind === "activity" && activities.some((a) => a.slug === slug);
  if (!known) return { error: "This item no longer exists." };

  if (form.get("intent") === "reset") {
    await getDb().delete(catalog_overrides).where(and(eq(catalog_overrides.kind, kind), eq(catalog_overrides.slug, slug)));
    revalidatePath("/", "layout");
    return { done: "Back to the original." };
  }
  const low = dollars(form.get("low"), 20_000);
  const high = kind === "stay" ? dollars(form.get("high"), 20_000) : null;
  if (low === undefined || high === undefined) return { error: "Enter prices as whole US dollars, or leave them empty." };
  if (low === null && high !== null) return { error: "Enter the December to June price too." };
  const imageUrl = kind === "stay" ? clean(form.get("imageUrl"), 1000) : "";
  if (imageUrl && !/^https:\/\/[^\s"'<>]+$/.test(imageUrl)) return { error: "The photo address must start with https://" };

  const values = { priceLow: low, priceHigh: high, imageUrl: imageUrl || null, hidden: form.get("hidden") === "on", updatedAt: new Date() };
  await getDb().insert(catalog_overrides).values({ kind, slug, ...values }).onConflictDoUpdate({ target: [catalog_overrides.kind, catalog_overrides.slug], set: values });
  revalidatePath("/", "layout");
  return { done: "Saved. The site is up to date." };
}

export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const entries: [string, string][] = [];
  for (const key of Object.keys(defaultRates)) {
    const text = clean(form.get(key), 20).replace(/,/g, "");
    const value = Number(text) / (key === "childShare" ? 100 : 1);
    if (text === "" || !Number.isFinite(value) || value < 0 || (key === "childShare" && value > 1) || (key.endsWith("PerUsd") && value === 0)) return { error: "Check the prices. Each one needs a number, and the child rate is a percentage from 0 to 100." };
    entries.push([`rate.${key}`, String(value)]);
  }
  const email = clean(form.get("contactEmail"), 254);
  const phone = clean(form.get("contactPhone"), 40);
  const whatsapp = clean(form.get("whatsapp"), 40);
  if (email && !isEmail(email)) return { error: "Check the contact email address." };
  if ((phone && !isPhone(phone)) || (whatsapp && !isPhone(whatsapp))) return { error: "Check the phone numbers. Include the country code." };
  entries.push(["contact.email", email], ["contact.phone", phone], ["contact.whatsapp", whatsapp]);
  await getDb().transaction(async (tx) => {
    for (const [key, value] of entries) await tx.insert(app_settings).values({ key, value }).onConflictDoUpdate({ target: app_settings.key, set: { value } });
  });
  revalidatePath("/", "layout");
  return { done: "Settings saved." };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const [user] = await getDb().select().from(users).where(eq(users.id, admin.id));
  if (!user || !verifyPassword(current, user.passwordHash)) return { error: "Your current password is not right." };
  if (next.length < MIN_PASSWORD_LENGTH || next.length > 500) return { error: `Choose a password of at least ${MIN_PASSWORD_LENGTH} characters.` };
  const passwordHash = hashPassword(next);
  await getDb().update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, admin.id));
  await startSession({ username: user.username, passwordHash });
  return { done: "Password changed. Any other device is now signed out." };
}
