import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { getAdmin } from "@/lib/auth";
import { readSnapshot } from "@/lib/bookings";
import { today } from "@/lib/dates";

/** Quoted, and defused where a spreadsheet would run the text as a formula. */
const cell = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await getAdmin())) return new Response("Sign in first.", { status: 401 });
  const rows = await getDb().select().from(bookings).orderBy(desc(bookings.createdAt));
  const lines = [
    ["Reference", "Status", "Payment", "Name", "Email", "Phone", "Start date", "Travellers", "Days", "Route", "Estimate USD", "Quote USD", "Sent"],
    ...rows.map((b) => [
      b.reference, b.status, b.paymentStatus, b.customerName, b.customerEmail, b.customerPhone, b.startDate, b.travellerCount, b.tripDurationDays,
      readSnapshot(b)?.stops.map((s) => `${s.place} (${s.nights})`).join(", ") ?? "", b.estimatedTotalUsd, b.finalTotalUsd, b.createdAt.toISOString().slice(0, 10),
    ]),
  ];
  return new Response(`\uFEFF${lines.map((line) => line.map(cell).join(",")).join("\r\n")}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="bookings-${today()}.csv"`, "Cache-Control": "no-store" },
  });
}
