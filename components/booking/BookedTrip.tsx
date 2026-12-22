import type { Booking } from "@/db/schema";
import { readSnapshot } from "@/lib/bookings";

/** The trip as it was when the request was sent. */
export function BookedTrip({ booking }: { booking: Booking }) {
  const snapshot = readSnapshot(booking);
  if (!snapshot) return <p>{booking.tripDurationDays} days for {booking.travellerCount}. This request came in through the old site, so it has no stop-by-stop list.</p>;
  return (
    <ol>
      {snapshot.stops.map((s, i) => (
        <li key={i} className="flex gap-3 border-t border-line py-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cichlid text-[0.9rem] font-bold" aria-hidden="true">{i + 1}</span>
          <div>
            <p className="font-semibold">{s.place}, {s.nights} {s.nights === 1 ? "night" : "nights"}</p>
            <p className="text-[0.96rem] text-slate">{s.stay ?? "Place to stay to be suggested"}{s.activities.length > 0 && `. ${s.activities.join(", ")}.`}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
