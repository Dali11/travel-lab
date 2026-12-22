import { type Status } from "@/lib/bookings";

/** Worded for the operator: what the state means for them. */
const text: Record<Status, string> = { pending: "Send a quote", quoted: "Quote sent", accepted: "Confirm bookings", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
const tone: Record<Status, string> = {
  pending: "bg-cichlid text-ink", accepted: "bg-cichlid text-ink", quoted: "bg-shoal text-ink ring-1 ring-line",
  confirmed: "bg-reef text-white", completed: "bg-shoal text-slate", cancelled: "bg-shoal text-slate",
};
export function StatusTag({ status }: { status: Status }) {
  return <span className={`inline-block rounded-ctl px-2.5 py-1 text-[0.92rem] font-semibold whitespace-nowrap ${tone[status]}`}>{text[status]}</span>;
}
