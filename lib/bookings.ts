import { randomBytes, timingSafeEqual } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { booking_events, bookings, type Booking } from "@/db/schema";
import type { Draft } from "./catalog/types";
import type { Estimate } from "./pricing";
import { SITE_URL } from "./site";

/** What `bookings.itinerary` holds for requests made on the redesigned site. */
export type BookingSnapshot = { version: 2; draft: Draft; estimate: Estimate; stops: { place: string; stay: string | null; nights: number; activities: string[] }[] };

export const readSnapshot = (booking: Booking): BookingSnapshot | null => {
  const value = booking.itinerary as Partial<BookingSnapshot>;
  return value?.version === 2 ? (value as BookingSnapshot) : null;
};

/**
 * pending -> quoted -> accepted -> confirmed -> completed, with cancelled
 * reachable from any open state. A change request moves a quote back to pending.
 */
export const STATUSES = ["pending", "quoted", "accepted", "confirmed", "completed", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];

export const statusLabel: Record<Status, string> = {
  pending: "Request received",
  quoted: "Quote ready",
  accepted: "Quote accepted",
  confirmed: "Trip confirmed",
  completed: "Trip completed",
  cancelled: "Cancelled",
};

export const asStatus = (value: string): Status => ((STATUSES as readonly string[]).includes(value) ? (value as Status) : "pending");

// No 0/O or 1/I, so a reference can be read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const newReference = () => `TL-${Array.from(randomBytes(7), (b) => ALPHABET[b % 32]).join("")}`;
export const newToken = () => randomBytes(24).toString("base64url");

export const bookingUrl = (booking: Pick<Booking, "reference" | "accessToken">, absolute = false) =>
  `${absolute ? SITE_URL : ""}/booking/${booking.reference}?key=${booking.accessToken ?? ""}`;

export async function findBooking(reference: string): Promise<Booking | null> {
  const [row] = await getDb().select().from(bookings).where(eq(bookings.reference, reference.trim().toUpperCase()));
  return row ?? null;
}

/** The booking, only if the key from the customer's private link matches. */
export async function findBookingWithKey(reference: string, key: string): Promise<Booking | null> {
  const booking = await findBooking(reference);
  if (!booking?.accessToken || !key) return null;
  const a = Buffer.from(booking.accessToken);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b) ? booking : null;
}

export const eventsFor = (bookingId: number) =>
  getDb().select().from(booking_events).where(eq(booking_events.bookingId, bookingId)).orderBy(asc(booking_events.createdAt), asc(booking_events.id));

export async function addEvent(bookingId: number, actor: "customer" | "team", summary: string, message: string | null = null, internal = false) {
  await getDb().insert(booking_events).values({ bookingId, actor, summary, message, internal });
}
