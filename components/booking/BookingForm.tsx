"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { EstimateLines } from "@/components/booking/EstimateLines";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Price, useSite } from "@/components/ui/SiteState";
import { formatDate, isDate, today } from "@/lib/dates";
import { MAX_NIGHTS, MAX_PARTY, parseDraft } from "@/lib/draft";
import { estimate } from "@/lib/pricing";
import { isEmail, isPhone } from "@/lib/text";
import type { Catalog, Draft } from "@/lib/catalog/types";

type Details = { name: string; email: string; phone: string; notes: string; website: string };
type Errors = Partial<Record<keyof Details | "startDate", string>>;
const STEPS = ["Your trip", "Your details", "Check and send"];

export function BookingForm({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const { ready, draft: saved, setDraft, clearDraft } = useSite();
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "", notes: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const draft = useMemo(() => parseDraft(saved, catalog) ?? saved, [saved, catalog]);
  const price = useMemo(() => estimate(draft, catalog), [draft, catalog]);

  if (!ready) return <div className="wrap min-h-[50vh]" aria-busy="true"><p>Loading your trip</p></div>;
  if (draft.stops.length === 0 && !sending) {
    return (
      <div className="wrap min-h-[40vh]">
        <p className="max-w-[56ch] text-lg">You have not chosen a trip yet. Start from a ready-made one or build your own, then come back here to book it.</p>
        <div className="mt-6 flex flex-wrap items-center gap-6"><Link href="/trips" className="btn btn-go">See ready-made trips</Link><Link href="/plan" className="link">Plan your own</Link></div>
      </div>
    );
  }

  const go = (next: number) => {
    setStep(next);
    setFailure(null);
    requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block: "center" }); });
  };
  const update = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));
  const check = (at: number): Errors => {
    const found: Errors = {};
    if (at === 0 && !draft.startDate) found.startDate = "Choose a start date.";
    if (at === 1) {
      if (details.name.trim().length < 2) found.name = "Enter your full name.";
      if (!isEmail(details.email.trim())) found.email = "Enter an email address, like name@example.com.";
      if (!isPhone(details.phone.trim())) found.phone = "Enter a phone number, including the country code.";
    }
    return found;
  };
  const next = () => {
    const found = check(step);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`f-${first}`)?.focus();
    else go(step + 1);
  };
  const send = async () => {
    setSending(true);
    setFailure(null);
    try {
      const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...details, draft }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Your request was not sent. Try again in a few minutes.");
      router.push(`${body.url}&new=1`);
      clearDraft();
    } catch (error) {
      setSending(false);
      setFailure(error instanceof TypeError ? "Your request was not sent because the connection dropped. Check your internet and try again." : (error as Error).message);
    }
  };

  const field = (key: "name" | "email" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement>, hint?: string) => (
    <div>
      <label className="label" htmlFor={`f-${key}`}>{label}</label>
      {hint && <p className="hint mb-1.5" id={`h-${key}`}>{hint}</p>}
      <input id={`f-${key}`} className="input" value={details[key]} onChange={(e) => setDetails({ ...details, [key]: e.target.value })} aria-invalid={Boolean(errors[key])} aria-describedby={`${hint ? `h-${key} ` : ""}e-${key}`} {...extra} />
      <p id={`e-${key}`} className="error-text mt-1.5">{errors[key]}</p>
    </div>
  );
  const tooLong = price.nights > MAX_NIGHTS;

  return (
    <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="max-w-[640px]">
        <ol className="flex gap-2" aria-label="Booking steps">
          {STEPS.map((name, i) => (
            <li key={name} aria-current={i === step ? "step" : undefined} className={`flex-1 border-t-4 pt-2 text-[0.94rem] ${i <= step ? "border-water font-semibold" : "border-line text-slate"}`}>
              {i < step ? <button type="button" className="underline underline-offset-3" onClick={() => go(i)}>{name}</button> : name}
            </li>
          ))}
        </ol>
        <h2 ref={heading} tabIndex={-1} className="title-2 mt-8 outline-none">{STEPS[step]}</h2>

        {step === 0 && (
          <div className="mt-6 grid gap-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1.6fr_1fr_1fr]">
              <div className="col-span-2 sm:col-span-1">
                <label className="label" htmlFor="f-startDate">Start date</label>
                <input id="f-startDate" type="date" className="input" min={today()} value={draft.startDate} aria-invalid={Boolean(errors.startDate)} aria-describedby="e-startDate" onChange={(e) => { setErrors({}); update({ startDate: isDate(e.target.value) ? e.target.value : "" }); }} />
              </div>
              <label className="field"><span className="label">Adults</span><select className="input" value={draft.adults} onChange={(e) => { const adults = Number(e.target.value); update({ adults, children: Math.min(draft.children, MAX_PARTY - adults) }); }}>{Array.from({ length: MAX_PARTY }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>
              <label className="field"><span className="label">Children</span><select className="input" value={draft.children} onChange={(e) => update({ children: Number(e.target.value) })}>{Array.from({ length: Math.min(10, MAX_PARTY - draft.adults) + 1 }, (_, i) => <option key={i}>{i}</option>)}</select></label>
            </div>
            <p id="e-startDate" className="error-text -mt-4 empty:hidden">{errors.startDate}</p>
            <TripSummary draft={draft} catalog={catalog} />
            <p><Link href="/plan" className="link">Change places, rooms or activities</Link></p>
            {tooLong && <p className="error-text">Trips can be up to {MAX_NIGHTS} nights. Shorten this one to continue.</p>}
            <button type="button" className="btn btn-go justify-self-start" disabled={tooLong} onClick={next}>Continue</button>
          </div>
        )}

        {step === 1 && (
          <form className="mt-6 grid gap-5" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
            {field("name", "Full name", { autoComplete: "name", maxLength: 160 })}
            {field("email", "Email address", { type: "email", autoComplete: "email", maxLength: 254 }, "We send your quote here.")}
            {field("phone", "Phone or WhatsApp number", { type: "tel", autoComplete: "tel", maxLength: 40 }, "Include your country code, like +44 or +1.")}
            <div>
              <label className="label" htmlFor="f-notes">Anything we should know? (optional)</label>
              <p className="hint mb-1.5" id="h-notes">Flexible dates, children’s ages, food, access needs, flight times.</p>
              <textarea id="f-notes" rows={5} maxLength={2000} className="input" aria-describedby="h-notes" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} />
            </div>
            <div className="hidden" aria-hidden="true"><label>Leave this empty<input tabIndex={-1} autoComplete="off" value={details.website} onChange={(e) => setDetails({ ...details, website: e.target.value })} /></label></div>
            <div className="flex gap-3"><button className="btn btn-go">Continue</button><button type="button" className="btn btn-plain" onClick={() => go(0)}>Back</button></div>
          </form>
        )}

        {step === 2 && (
          <div className="mt-6 grid gap-7">
            <TripSummary draft={draft} catalog={catalog} />
            <dl className="grid gap-x-6 gap-y-2 border-t border-line pt-5 sm:grid-cols-[120px_1fr]">
              {([["Name", details.name], ["Email", details.email], ["Phone", details.phone], ["Notes", details.notes || "None"]] as const).map(([k, v]) => <div key={k} className="contents"><dt className="text-slate">{k}</dt><dd className="break-words whitespace-pre-wrap">{v}</dd></div>)}
            </dl>
            <p><button type="button" className="link" onClick={() => go(1)}>Change my details</button></p>
            <div className="rounded-panel bg-shoal p-5"><h3 className="title-3">What happens next</h3><p className="mt-2">We check rooms and prices for your dates, then send you a quote. Sending this does not reserve anything, and you pay nothing until you accept.</p></div>
            {failure && <p role="alert" className="error-text rounded-ctl border-2 border-alert px-4 py-3">{failure}</p>}
            <div className="flex flex-wrap gap-3"><button type="button" className="btn btn-go" disabled={sending} onClick={send}>{sending ? "Sending" : "Send booking request"}</button><button type="button" className="btn btn-plain" disabled={sending} onClick={() => go(1)}>Back</button></div>
          </div>
        )}
      </div>

      <aside>
        <div className="panel p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="text-slate">Estimate for {draft.adults + draft.children} {draft.adults + draft.children === 1 ? "person" : "people"}</p>
          <p className="text-[2rem] leading-tight font-bold [font-stretch:110%]" aria-live="polite"><Price usd={price.total} /></p>
          {price.unpriced > 0 && <p className="text-slate">plus {price.unpriced} {price.unpriced === 1 ? "item" : "items"} priced in your quote</p>}
          <div className="mt-5 border-t border-line pt-4"><EstimateLines estimate={price} /></div>
          <MalawiMap destinations={catalog.destinations} route={draft.stops.map((s) => s.destination)} start={draft.start} end={draft.end} labels="route" title="Map of your route" className="mx-auto mt-6 hidden h-[300px] w-auto overflow-visible lg:block" />
        </div>
      </aside>
    </div>
  );
}

function TripSummary({ draft, catalog }: { draft: Draft; catalog: Catalog }) {
  const { endDate, nights } = estimate(draft, catalog);
  return (
    <div>
      {draft.startDate && endDate && <p className="mb-3 font-semibold">{formatDate(draft.startDate)} to {formatDate(endDate)}, {nights} {nights === 1 ? "night" : "nights"}</p>}
      <ol>
        {draft.stops.map((s, i) => (
          <li key={i} className="flex gap-3 border-t border-line py-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky text-[0.9rem] font-bold" aria-hidden="true">{i + 1}</span>
            <div>
              <p className="font-semibold">{catalog.destinations.find((d) => d.slug === s.destination)?.name}, {s.nights} {s.nights === 1 ? "night" : "nights"}</p>
              <p className="text-[0.96rem] text-slate">{catalog.stays.find((x) => x.slug === s.stay)?.name ?? "Place to stay suggested in your quote"}{s.activities.length > 0 && `. ${s.activities.map((a) => catalog.activities.find((x) => x.slug === a)?.name).join(", ")}.`}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
