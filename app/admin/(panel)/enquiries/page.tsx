import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { ActionForm } from "../ActionForm";
import { setEnquiryHandled } from "../actions";

export const metadata: Metadata = { title: "Messages" };

export default async function EnquiriesPage() {
  await requireAdmin();
  const rows = await getDb().select().from(enquiries).orderBy(asc(enquiries.handled), desc(enquiries.createdAt)).limit(200);
  const open = rows.filter((e) => !e.handled);
  const done = rows.filter((e) => e.handled);

  const card = (e: (typeof rows)[number]) => (
    <li key={e.id} className={`panel p-5 ${e.handled ? "text-slate" : ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-[1.15rem]">{e.name}</h3><p className="text-[0.92rem] text-slate">{formatDate(e.createdAt.toISOString().slice(0, 10))}</p></div>
      <p className="text-[0.94rem] text-slate">{e.topic}</p>
      <p className="mt-3 whitespace-pre-wrap break-words">{e.message}</p>
      <p className="mt-3 text-[0.94rem] break-all text-slate">{e.email}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className={`btn btn-small ${e.handled ? "btn-plain" : "btn-go"}`} href={`mailto:${e.email}?subject=${encodeURIComponent(e.topic)}`}>Reply by email</a>
        <ActionForm action={setEnquiryHandled}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="handled" value={e.handled ? "0" : "1"} /><button className="btn btn-plain btn-small">{e.handled ? "Mark as not done" : "Mark as done"}</button></ActionForm>
      </div>
    </li>
  );

  return (
    <>
      <h1 className="title-2">Messages</h1>
      <p className="mt-1 text-slate">Sent through your contact page.</p>
      {open.length > 0 ? <ul className="mt-6 grid max-w-[860px] gap-4">{open.map(card)}</ul> : <p className="mt-6 max-w-[860px] rounded-panel bg-shoal p-5">{done.length > 0 ? "You have answered every message." : "No messages yet."}</p>}
      {done.length > 0 && (
        <details className="mt-8 max-w-[860px]" open={open.length === 0}>
          <summary className="title-3 py-2 font-bold">Done, {done.length}</summary>
          <ul className="mt-3 grid gap-4">{done.map(card)}</ul>
        </details>
      )}
    </>
  );
}
