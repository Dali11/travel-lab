"use client";

import { useActionState } from "react";
import { lookUpBooking, type LookupState } from "@/app/(site)/booking/actions";
import { unanswered } from "@/lib/connection";

const send = (state: LookupState, form: FormData): Promise<LookupState> =>
  lookUpBooking(state, form).catch((error) => ({ error: unanswered(error), reference: String(form.get("reference")), email: String(form.get("email")) }));

export function LookupForm() {
  const [state, action, pending] = useActionState(send, {});
  return (
    <form action={action} className="grid max-w-[460px] gap-5" key={`${state.reference}|${state.email}`}>
      {state.error && <p role="alert" className="error-text rounded-ctl border-2 border-alert px-4 py-3">{state.error}</p>}
      <label className="field"><span className="label">Booking reference</span><input name="reference" required defaultValue={state.reference} placeholder="TL-" autoCapitalize="characters" autoComplete="off" className="input uppercase" /></label>
      <label className="field"><span className="label">Email address you booked with</span><input name="email" type="email" required defaultValue={state.email} autoComplete="email" className="input" /></label>
      <button className="btn btn-go justify-self-start" disabled={pending}>{pending ? "Looking" : "Find my booking"}</button>
    </form>
  );
}
