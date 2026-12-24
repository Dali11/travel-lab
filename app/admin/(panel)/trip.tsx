import type { Booking } from "@/db/schema";
import { readSnapshot, type Status } from "@/lib/bookings";
import { destinations } from "@/lib/catalog/destinations";
import type { PhotoId } from "@/lib/catalog/types";
import { countdown, today } from "@/lib/dates";

/** The place with the most nights, since most trips start in the same city. Requests from the old site have no list of places. */
export function tripPhoto(booking: Booking): PhotoId {
  const main = [...(readSnapshot(booking)?.draft.stops ?? [])].sort((a, b) => b.nights - a.nights)[0];
  return destinations.find((d) => d.slug === main?.destination)?.photo ?? "lake-sailboats";
}

/** How soon the trip starts, in red when the date has passed and it was never confirmed. */
export function StartsIn({ date, status }: { date: string; status: Status }) {
  if (status === "completed" || status === "cancelled") return null;
  if (date >= today()) return <span className="font-semibold">{countdown(date)}</span>;
  return status === "confirmed" ? <span className="font-semibold">Trip has started</span> : <span className="font-semibold text-alert">{countdown(date)}</span>;
}
