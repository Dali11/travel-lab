import { type Status } from "@/lib/bookings";
import { countdown, today } from "@/lib/dates";

/** How soon the trip starts, in red when the date has passed and it was never confirmed. */
export function StartsIn({ date, status }: { date: string; status: Status }) {
  if (status === "completed" || status === "cancelled") return null;
  if (date >= today()) return <span className="font-semibold">{countdown(date)}</span>;
  return status === "confirmed" ? <span className="font-semibold">Trip has started</span> : <span className="font-semibold text-alert">{countdown(date)}</span>;
}
