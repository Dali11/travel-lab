"use client";

import { useActionState, useState } from "react";
import { unanswered } from "@/lib/connection";
import { services } from "@/lib/services";
import { sendEnquiry, type ContactState } from "./actions";
import { TOPICS } from "./topics";

const send = (state: ContactState, form: FormData): Promise<ContactState> =>
  sendEnquiry(state, form).catch((error) => {
    const typed = (name: string) => String(form.get(name));
    return { error: unanswered(error), values: { name: typed("name"), email: typed("email"), topic: typed("topic"), message: typed("message") } };
  });

export function ContactForm({ topic: first = TOPICS[0] }: { topic?: string }) {
  const [topic, setTopic] = useState(first);
  const tell = services.find((s) => s.topic === topic)?.tell;
  const [state, action, pending] = useActionState(send, {});
  if (state.sent) {
    return <div role="status" className="rounded-panel bg-shoal p-6"><h2 className="title-3">Message sent</h2><p className="mt-2">We will reply to the email address you gave.</p></div>;
  }
  const v = state.values ?? {};
  return (
    <form action={action} className="grid gap-5" key={JSON.stringify(v)}>
      {state.error && <p role="alert" className="error-text rounded-ctl border-2 border-alert px-4 py-3">{state.error}</p>}
      <label className="field"><span className="label">Your name</span><input name="name" required autoComplete="name" defaultValue={v.name} maxLength={160} className="input" /></label>
      <label className="field"><span className="label">Email address</span><input type="email" name="email" required autoComplete="email" defaultValue={v.email} maxLength={254} className="input" /></label>
      <label className="field"><span className="label">What is it about?</span><select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="input">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="field"><span className="label">Message</span><textarea name="message" required rows={6} minLength={10} maxLength={3000} defaultValue={v.message} className="input" aria-describedby="tell" /><span id="tell" className="hint mt-1.5 block">{tell && `Please include: ${tell.charAt(0).toLowerCase()}${tell.slice(1)}`}</span></label>
      <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn btn-go justify-self-start" disabled={pending}>{pending ? "Sending" : "Send message"}</button>
    </form>
  );
}
