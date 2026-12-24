import Link from "next/link";
import { and, count, desc, ilike, inArray, or, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { asStatus, readSnapshot, STATUSES, type Status } from "@/lib/bookings";
import { formatDate } from "@/lib/dates";
import { StatusTag } from "./StatusTag";

const VIEWS: Record<string, { label: string; statuses: readonly Status[] }> = {
  todo: { label: "Needs you", statuses: ["pending", "accepted"] },
  waiting: { label: "Waiting for customer", statuses: ["quoted"] },
  confirmed: { label: "Confirmed", statuses: ["confirmed"] },
  closed: { label: "Closed", statuses: ["completed", "cancelled"] },
  all: { label: "All", statuses: STATUSES },
};
const PAGE = 25;

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.trim().slice(0, 100) : "";
  const view = typeof raw.view === "string" && Object.hasOwn(VIEWS, raw.view) ? raw.view : q ? "all" : "todo";
  const page = Math.max(1, Math.floor(Number(raw.page)) || 1);

  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const where: SQL | undefined = and(
    inArray(bookings.status, [...VIEWS[view].statuses]),
    q ? or(ilike(bookings.customerName, pattern), ilike(bookings.customerEmail, pattern), ilike(bookings.reference, pattern)) : undefined,
  );
  const db = getDb();
  const [counts, rows] = await Promise.all([
    db.select({ status: bookings.status, n: count() }).from(bookings).groupBy(bookings.status),
    db.select().from(bookings).where(where).orderBy(desc(bookings.createdAt)).limit(PAGE + 1).offset((page - 1) * PAGE),
  ]);
  const total = (statuses: readonly Status[]) => counts.filter((c) => (statuses as readonly string[]).includes(c.status)).reduce((sum, c) => sum + c.n, 0);
  const link = (to: number) => `/admin?${new URLSearchParams({ view, ...(q ? { q } : {}), page: String(to) })}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="title-2">Bookings</h1>
        <form className="flex w-full gap-2 sm:w-auto"><label className="min-w-0 flex-1 sm:flex-none"><span className="sr-only">Search name, email or reference</span><input type="search" name="q" defaultValue={q} placeholder="Name, email or reference" className="input !min-h-10 sm:w-64" /></label><button className="btn btn-plain btn-small shrink-0">Search</button></form>
      </div>
      <nav aria-label="Booking lists" className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-b border-line">
        {Object.entries(VIEWS).map(([id, v]) => <Link key={id} href={`/admin?view=${id}`} aria-current={id === view ? "page" : undefined} className="-mb-px border-b-[3px] border-transparent py-2 font-medium hover:border-line aria-[current=page]:border-water aria-[current=page]:font-bold">{v.label} <span className="font-normal text-slate">{total(v.statuses)}</span></Link>)}
      </nav>
      {rows.length === 0 ? (
        <p className="mt-8">{q ? `No bookings match “${q}”.` : view === "todo" ? "Nothing needs you right now. New requests and accepted quotes appear here." : "No bookings in this list."}</p>
      ) : (
        <ul>
          {rows.slice(0, PAGE).map((b) => {
            const trip = readSnapshot(b);
            return (
              <li key={b.id} className="group relative grid gap-x-6 gap-y-1 border-b border-line py-4 hover:bg-shoal md:grid-cols-[1.3fr_1.8fr_130px_170px] md:items-center md:px-3">
                <div><Link href={`/admin/bookings/${b.reference}`} className="font-semibold after:absolute after:inset-0 group-hover:underline">{b.customerName}</Link><p className="text-[0.94rem] text-slate">{b.reference}</p></div>
                <div><p>{formatDate(b.startDate)}, {b.travellerCount} {b.travellerCount === 1 ? "person" : "people"}</p><p className="text-[0.94rem] text-slate">{trip ? trip.stops.map((s) => s.place).join(", ") : `${b.tripDurationDays} days`}</p></div>
                <p>{b.finalTotalUsd !== null ? <strong>${b.finalTotalUsd.toLocaleString("en-US")}</strong> : b.estimatedTotalUsd !== null ? <span className="text-slate">about ${b.estimatedTotalUsd.toLocaleString("en-US")}</span> : <span className="text-slate">No estimate</span>}</p>
                <div className="md:justify-self-end"><StatusTag status={asStatus(b.status)} /></div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-6">
        {page > 1 && <Link href={link(page - 1)} className="link">Newer</Link>}
        {rows.length > PAGE && <Link href={link(page + 1)} className="link">Older</Link>}
        <a href="/admin/export" className="link ml-auto">Download all as a spreadsheet (CSV)</a>
      </div>
    </>
  );
}
