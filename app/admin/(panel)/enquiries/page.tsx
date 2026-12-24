import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { setEnquiryHandled } from "../actions";

export const metadata: Metadata = { title: "Messages" };

export default async function EnquiriesPage() {
  await requireAdmin();
  const rows = await getDb().select().from(enquiries).orderBy(asc(enquiries.handled), desc(enquiries.createdAt)).limit(200);
  return (
    <>
      <h1 className="title-2">Messages</h1>
      <p className="mt-2">Sent through the contact page. The newest unanswered ones come first.</p>
      {rows.length === 0 && <p className="mt-8">No messages yet.</p>}
      <ul className="mt-6 max-w-[860px]">
        {rows.map((e) => (
          <li key={e.id} className={`border-t border-line py-5 ${e.handled ? "text-slate" : ""}`}>
            <h2 className="title-3">{e.topic}{e.handled && <span className="font-medium"> (done)</span>}</h2>
            <p className="mt-1">{e.name}, <a className="link break-all" href={`mailto:${e.email}?subject=${encodeURIComponent(e.topic)}`}>{e.email}</a>, {formatDate(e.createdAt.toISOString().slice(0, 10))}</p>
            <p className="mt-3 whitespace-pre-wrap break-words">{e.message}</p>
            <form action={setEnquiryHandled} className="mt-3"><input type="hidden" name="id" value={e.id} /><input type="hidden" name="handled" value={e.handled ? "0" : "1"} /><button className="btn btn-plain btn-small">{e.handled ? "Mark as not done" : "Mark as done"}</button></form>
          </li>
        ))}
      </ul>
    </>
  );
}
