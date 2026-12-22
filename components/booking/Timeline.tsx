import type { BookingEvent } from "@/db/schema";

const when = (date: Date) => date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Blantyre" });

export function Timeline({ events, customerName, forTeam = false }: { events: BookingEvent[]; customerName: string; forTeam?: boolean }) {
  const shown = forTeam ? events : events.filter((e) => !e.internal);
  if (shown.length === 0) return <p>Nothing yet.</p>;
  return (
    <ol>
      {[...shown].reverse().map((e) => (
        <li key={e.id} className="border-t border-line py-3">
          <p><strong className="font-semibold">{e.actor === "customer" ? (forTeam ? customerName : "You") : "Travel Lab"}</strong> {e.summary.charAt(0).toLowerCase() + e.summary.slice(1)}{e.internal && <span className="text-slate"> (only visible here)</span>}</p>
          {e.message && <p className="mt-1 whitespace-pre-wrap break-words">{e.message}</p>}
          <p className="hint mt-1"><time dateTime={e.createdAt.toISOString()}>{when(e.createdAt)}</time></p>
        </li>
      ))}
    </ol>
  );
}
