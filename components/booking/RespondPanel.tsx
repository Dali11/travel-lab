"use client";

import { useActionState, useState } from "react";
import { respondToBooking, type ResponseState } from "@/app/(site)/booking/actions";
import type { Status } from "@/lib/bookings";
import { unanswered } from "@/lib/connection";

type Panel = "change" | "cancel" | null;
type State = ResponseState & { typed?: string };

export function RespondPanel({ reference, accessKey, status, quoted, expired }: { reference: string; accessKey: string; status: Status; quoted: number | null; expired: boolean }) {
  const [open, setOpen] = useState<Panel>(null);
  const [state, action, pending] = useActionState(
    (previous: State, form: FormData): Promise<State> =>
      respondToBooking(previous, form).catch((error) => {
        const problem = unanswered(error);
        // Opens the same form again, with what was typed.
        const intent = form.get("intent");
        if (intent === "change" || intent === "cancel") setOpen(intent);
        return { error: problem, typed: String(form.get("message") ?? "") };
      }),
    {},
  );
  const hidden = (intent: string) => (
    <><input type="hidden" name="reference" value={reference} /><input type="hidden" name="key" value={accessKey} /><input type="hidden" name="intent" value={intent} /><input type="hidden" name="shown" value={quoted ?? ""} /></>
  );
  const canAccept = status === "quoted" && !expired;
  const canChange = status === "pending" || status === "quoted";
  const canCancel = canChange || status === "accepted";

  return (
    <div className="no-print grid gap-4">
      {state.error && <p role="alert" className="error-text rounded-ctl border-2 border-alert px-4 py-3">{state.error}</p>}
      {state.done && <p role="status" className="rounded-ctl bg-reef px-4 py-3 font-semibold text-white">{state.done}</p>}
      {!open && (canAccept || canChange || canCancel) && (
        <div className="flex flex-wrap gap-3">
          {canAccept && <form action={action}>{hidden("accept")}<button className="btn btn-go" disabled={pending}>{pending ? "Accepting" : "Accept this quote"}</button></form>}
          {canChange && <button type="button" className="btn btn-plain" onClick={() => setOpen("change")}>Ask for a change</button>}
          {canCancel && <button type="button" className="btn btn-plain" onClick={() => setOpen("cancel")}>Cancel request</button>}
        </div>
      )}
      {open === "change" && canChange && (
        <form action={(data) => { action(data); setOpen(null); }} className="grid gap-4 rounded-panel bg-shoal p-5">
          {hidden("change")}
          <label className="field"><span className="label">What would you like to change?</span><textarea name="message" rows={4} required minLength={5} maxLength={2000} defaultValue={state.typed} autoFocus className="input" /></label>
          <div className="flex flex-wrap gap-3"><button className="btn btn-go" disabled={pending}>Send change request</button><button type="button" className="btn btn-plain" onClick={() => setOpen(null)}>Go back</button></div>
        </form>
      )}
      {open === "cancel" && canCancel && (
        <form action={(data) => { action(data); setOpen(null); }} className="grid gap-4 rounded-panel bg-shoal p-5">
          {hidden("cancel")}
          <p className="font-semibold">Cancel this trip request? You would need to send a new one to book again.</p>
          <label className="field"><span className="label">Tell us why (optional)</span><input name="message" maxLength={500} defaultValue={state.typed} className="input" /></label>
          <div className="flex flex-wrap gap-3"><button className="btn bg-alert text-white" disabled={pending}>Cancel my request</button><button type="button" className="btn btn-plain" onClick={() => setOpen(null)}>Keep it</button></div>
        </form>
      )}
    </div>
  );
}
