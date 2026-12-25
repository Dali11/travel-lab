import Link from "next/link";
import { and, count, desc, ilike, inArray, or, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { asStatus, readSnapshot, STATUSES, type Status } from "@/lib/bookings";
import { formatDate } from "@/lib/dates";
import { StartsIn } from "./StartsIn";
import { StatusTag } from "./StatusTag";

const VIEWS: Record<string, { label: string; statuses: readonly Status[] }> = {
  todo: { label: "Needs you", statuses: ["pending", "accepted"] },
  waiting: { label: "With customer", statuses: ["quoted"] },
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

  const todo = total(VIEWS.todo.statuses);
  const tiles = Object.entries(VIEWS).filter(([id]) => id !== "all");

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="title-2">Bookings</h1>
          <p className="mt-1 text-slate">{todo === 0 ? "Nothing needs you right now." : `${todo} ${todo === 1 ? "booking is" : "bookings are"} waiting for you.`}</p>
        </div>
        <form className="relative w-full sm:w-80">
          <label><span className="sr-only">Search name, email or reference</span><input type="search" name="q" defaultValue={q} placeholder="Name, email or reference" className="input !pr-14" /></label>
          <button aria-label="Search" className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-ctl text-water hover:bg-shoal"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg></button>
        </form>
      </div>

      <nav aria-label="Booking lists" className="mt-6 grid grid-cols-4 overflow-hidden rounded-panel bg-shoal">
        {tiles.map(([id, v]) => (
          <Link key={id} href={`/admin?view=${id}`} aria-current={id === view ? "page" : undefined} className="px-1 py-3 text-center text-[0.86rem] leading-tight hover:bg-sky/25 aria-[current=page]:bg-sky sm:text-base md:py-4">
            <span className="block text-[1.7rem] leading-none font-bold [font-stretch:112%]">{total(v.statuses)}</span>
            <span className="mt-1.5 block font-medium">{v.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-8 flex items-baseline justify-between gap-4">
        <h2 className="title-3">{q ? `Results for “${q}”` : view === "all" ? "All bookings" : VIEWS[view].label}</h2>
        {view !== "all" && <Link href="/admin?view=all" className="link">See all {total(STATUSES)}</Link>}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4">{q ? "No booking has that name, email address or reference." : view === "todo" ? "New requests and accepted quotes appear here." : "No bookings in this list."}</p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.slice(0, PAGE).map((b, i) => {
            const trip = readSnapshot(b);
            const status = asStatus(b.status);
            return (
              <li key={b.id} className="arrive group ticket relative flex flex-col" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3"><StatusTag status={status} /><span className="text-[0.92rem] text-slate">{b.reference}</span></div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <h3 className="min-w-0 text-[1.3rem] break-words"><Link href={`/admin/bookings/${b.reference}`} className="after:absolute after:inset-0 group-hover:underline">{b.customerName}</Link></h3>
                    <p className="shrink-0 text-right leading-tight">{b.finalTotalUsd !== null ? <><strong className="text-[1.2rem]">${b.finalTotalUsd.toLocaleString("en-US")}</strong><span className="block text-[0.86rem] text-slate">quoted</span></> : b.estimatedTotalUsd !== null ? <><strong className="text-[1.2rem]">${b.estimatedTotalUsd.toLocaleString("en-US")}</strong><span className="block text-[0.86rem] text-slate">estimate</span></> : <span className="text-[0.94rem] text-slate">No estimate</span>}</p>
                  </div>
                  {trip ? (
                    <ol className="mt-4">
                      {trip.stops.map((s, n) => (
                        <li key={n} className="relative flex justify-between gap-3 py-1 pl-6 before:absolute before:top-[0.8em] before:left-0 before:size-2.5 before:rounded-full before:bg-sky not-last:after:absolute not-last:after:top-[1.6em] not-last:after:-bottom-[0.6em] not-last:after:left-1 not-last:after:w-0.5 not-last:after:bg-line">
                          <span>{s.place}</span><span className="shrink-0 text-slate">{s.nights} {s.nights === 1 ? "night" : "nights"}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-4 text-slate">{b.tripDurationDays} days, sent through the old site</p>
                  )}
                </div>
                <div className="ticket-stub px-5 py-4">
                  <p>{formatDate(b.startDate)}, {b.travellerCount} {b.travellerCount === 1 ? "person" : "people"}</p>
                  <p className="text-[0.94rem]"><StartsIn date={b.startDate} status={status} /></p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-6">
        {page > 1 && <Link href={link(page - 1)} className="link">Newer</Link>}
        {rows.length > PAGE && <Link href={link(page + 1)} className="link">Older</Link>}
        <a href="/admin/export" className="link">Download all as a spreadsheet (CSV)</a>
      </div>
    </>
  );
}
