"use client";

import { useActionState } from "react";
import { sendEnquiry } from "./actions";
import { TOPICS } from "./topics";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendEnquiry, {});
  if (state.sent) {
    return <div role="status" className="rounded-panel bg-shoal p-6"><h2 className="title-3">Message sent</h2><p className="mt-2">We will reply to the email address you gave.</p></div>;
  }
  const v = state.values ?? {};
  return (
    <form action={action} className="grid gap-5" key={JSON.stringify(v)}>
      {state.error && <p role="alert" className="error-text rounded-ctl border-2 border-alert px-4 py-3">{state.error}</p>}
      <label className="field"><span className="label">Your name</span><input name="name" required autoComplete="name" defaultValue={v.name} maxLength={160} className="input" /></label>
      <label className="field"><span className="label">Email address</span><input type="email" name="email" required autoComplete="email" defaultValue={v.email} maxLength={254} className="input" /></label>
      <label className="field"><span className="label">What is it about?</span><select name="topic" defaultValue={v.topic || TOPICS[0]} className="input">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="field"><span className="label">Message</span><textarea name="message" required rows={6} minLength={10} maxLength={3000} defaultValue={v.message} className="input" /></label>
      <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn btn-go justify-self-start" disabled={pending}>{pending ? "Sending" : "Send message"}</button>
    </form>
  );
}
