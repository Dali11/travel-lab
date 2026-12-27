"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import { EstimateLines } from "@/components/booking/EstimateLines";
import { MalawiMap } from "@/components/ui/MalawiMap";
import { Price, useSite } from "@/components/ui/SiteState";
import { describeLeg, routeLegs } from "@/lib/catalog/drive";
import { addDays, formatDate, isDate, monthOf, today } from "@/lib/dates";
import { decodeDraft, encodeDraft, MAX_NIGHTS, MAX_PARTY, MAX_STOPS, parseDraft } from "@/lib/draft";
import { estimate, nightsOf } from "@/lib/pricing";
import { MAX_REORDER, shortestOrder, suggestStops, travelHours } from "@/lib/suggest";
import type { Catalog, Draft, Gateway, Stop } from "@/lib/catalog/types";
import { StopCard } from "./StopCard";
import { SuggestForm } from "./SuggestForm";

const LONG_DAY = 6;
const gateways = { lilongwe: "Lilongwe", blantyre: "Blantyre" };

export function Planner({ catalog, shared }: { catalog: Catalog; shared: string | null }) {
  const { ready, draft: saved, setDraft, clearDraft } = useSite();
  const [suggesting, setSuggesting] = useState(false);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const [removed, setRemoved] = useState<{ stop: Stop; index: number } | null>(null);
  const incoming = useMemo(() => (shared ? parseDraft(decodeDraft(shared), catalog) : null), [shared, catalog]);
  const [incomingOpen, setIncomingOpen] = useState(true);

  // Saved trips can name stays that have since been hidden; parseDraft drops those.
  const draft = useMemo(() => parseDraft(saved, catalog) ?? saved, [saved, catalog]);
  const price = useMemo(() => estimate(draft, catalog), [draft, catalog]);
  const legs = useMemo(() => routeLegs(draft.start, draft.stops, draft.end), [draft]);

  // Opening a shared link with no trip of your own loads it straight away.
  const loadShared = ready && incoming !== null && incomingOpen && saved.stops.length === 0;
  useEffect(() => {
    if (loadShared && incoming) setDraft(incoming);
  }, [loadShared, incoming, setDraft]);

  if (!ready) return <div className="wrap min-h-[60vh] py-10" aria-busy="true"><p>Loading your trip</p></div>;

  const update = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));
  const setStops = (stops: Stop[]) => update({ stops });
  const move = (i: number, by: -1 | 1) => {
    const stops = [...draft.stops];
    [stops[i], stops[i + by]] = [stops[i + by], stops[i]];
    setStops(stops);
  };
  const arrival = (i: number) => (draft.startDate ? addDays(draft.startDate, draft.stops.slice(0, i).reduce((sum, s) => sum + s.nights, 0)) : null);
  const better = shortestOrder(draft.start, draft.stops, draft.end);
  const saves = better === draft.stops ? 0 : travelHours(draft.start, draft.stops.map((s) => s.destination), draft.end) - travelHours(draft.start, better.map((s) => s.destination), draft.end);
  const tooLong = nightsOf(draft) > MAX_NIGHTS;
  const empty = draft.stops.length === 0;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/plan?t=${encodeDraft(draft)}`);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  const showIncoming = incoming && incomingOpen && !loadShared && encodeDraft(incoming) !== encodeDraft(draft);

  return (
    <div className="wrap grid gap-x-12 gap-y-10 pb-24 lg:grid-cols-[minmax(0,1fr)_400px] lg:pb-0">
      <div>
        {showIncoming && (
          <div className="mb-6 rounded-panel bg-shoal p-5" role="status">
            <p className="font-semibold">Someone shared a {nightsOf(incoming)}-night trip with you. You already have one of your own.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-go btn-small" onClick={() => { setDraft(incoming); setIncomingOpen(false); }}>Open the shared trip</button>
              <button type="button" className="btn btn-plain btn-small" onClick={() => setIncomingOpen(false)}>Keep mine</button>
            </div>
          </div>
        )}

        <section aria-label="Dates and travellers" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <label className="field col-span-2 sm:col-span-1"><span className="label">Start date</span>
            <input type="date" className="input" min={today()} value={draft.startDate} onChange={(e) => update({ startDate: isDate(e.target.value) ? e.target.value : "" })} />
          </label>
          <label className="field"><span className="label">Adults</span>
            <select className="input" value={draft.adults} onChange={(e) => { const adults = Number(e.target.value); update({ adults, children: Math.min(draft.children, MAX_PARTY - adults) }); }}>{Array.from({ length: MAX_PARTY }, (_, i) => <option key={i}>{i + 1}</option>)}</select>
          </label>
          <label className="field"><span className="label">Children</span>
            <select className="input" value={draft.children} onChange={(e) => update({ children: Number(e.target.value) })}>{Array.from({ length: Math.min(10, MAX_PARTY - draft.adults) + 1 }, (_, i) => <option key={i}>{i}</option>)}</select>
          </label>
          <label className="field col-span-2 sm:col-span-1"><span className="label">Arrive in</span>
            <select className="input" value={draft.start} onChange={(e) => update({ start: e.target.value as Gateway })}>{Object.entries(gateways).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
        </section>

        {(empty || suggesting) && (
          <div className="mt-8">
            <SuggestForm replacing={!empty} onCancel={empty ? undefined : () => setSuggesting(false)}
              onSuggest={(wish) => {
                const stops = suggestStops({ ...wish, month: draft.startDate ? monthOf(draft.startDate) : null, start: draft.start, end: draft.end }, catalog);
                update({ stops, from: null });
                setSuggesting(false);
              }} />
            {empty && <p className="mt-5">Or add your first stop below, or start from <Link href="/trips" className="link">a ready-made trip</Link>.</p>}
          </div>
        )}

        {!empty && !suggesting && (
          <>
            <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="title-2">Your route</h2>
              <button type="button" className="btn btn-plain btn-small" onClick={() => setSuggesting(true)}>Suggest another route</button>
            </div>
            {saves >= 1 && draft.stops.length <= MAX_REORDER && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-ctl bg-shoal px-4 py-3">
                <p>Visiting these in a different order saves about {Math.round(saves)} {Math.round(saves) === 1 ? "hour" : "hours"} of travel.</p>
                <button type="button" className="btn btn-plain btn-small" onClick={() => setStops(better)}>Use the shorter route</button>
              </div>
            )}
            <ol>
              {draft.stops.map((stop, i) => (
                <Fragment key={`${stop.destination}-${draft.stops.slice(0, i).filter((s) => s.destination === stop.destination).length}`}>
                  <li className="ml-[34px] border-l-[3px] border-dotted border-water py-3 pl-6 text-[0.96rem]">
                    {legs[i].hours === 0 ? (i === 0 ? `Arrive in ${gateways[draft.start]}` : "Stay where you are") : <>{describeLeg(legs[i])}{i === 0 && ` from ${gateways[draft.start]}`}</>}
                    {legs[i].road > LONG_DAY && <span className="block font-semibold text-alert">A long day on the road. Consider a night on the way.</span>}
                  </li>
                  <StopCard stop={stop} index={i} count={draft.stops.length} arrives={arrival(i)} catalog={catalog}
                    onChange={(next) => setStops(draft.stops.map((s, n) => (n === i ? next : s)))}
                    onMove={(by) => move(i, by)}
                    onRemove={() => { setRemoved({ stop, index: i }); setStops(draft.stops.filter((_, n) => n !== i)); }} />
                </Fragment>
              ))}
              <li className="ml-[34px] border-l-[3px] border-dotted border-water py-3 pl-6 text-[0.96rem]">
                {legs[legs.length - 1].hours === 0 ? "Leave from" : `${describeLeg(legs[legs.length - 1])} to`}{" "}
                <label><span className="sr-only">Leave from</span>
                  <select className="rounded-ctl border border-[#9a8e77] bg-white px-2 py-1 font-semibold" value={draft.end} onChange={(e) => update({ end: e.target.value as Gateway })}>{Object.entries(gateways).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                </label>
                {price.endDate && <>, {formatDate(price.endDate, false)}</>}
              </li>
            </ol>
          </>
        )}

        {removed && (
          <p role="status" className="mt-4 flex items-center gap-3">{catalog.destinations.find((d) => d.slug === removed.stop.destination)?.name} removed.
            <button type="button" className="link" onClick={() => { setStops([...draft.stops.slice(0, removed.index), removed.stop, ...draft.stops.slice(removed.index)]); setRemoved(null); }}>Undo</button>
          </p>
        )}
        {!suggesting && draft.stops.length < MAX_STOPS && <AddStop catalog={catalog} onAdd={(stop) => { setRemoved(null); setStops([...draft.stops, stop]); }} />}
      </div>

      <aside>
        <div className="lg:sticky lg:top-24">
          <div className="panel p-5 sm:p-6">
            {empty ? (
              <><h2 className="title-3">Your price</h2><p className="mt-2">Add a stop and the estimate appears here.</p></>
            ) : (
              <>
                <h2 className="text-base font-medium text-slate">Estimate for {price.nights} {price.nights === 1 ? "night" : "nights"}, {draft.adults + draft.children} {draft.adults + draft.children === 1 ? "person" : "people"}</h2>
                <p className="text-[2rem] leading-tight font-bold [font-stretch:110%]" aria-live="polite"><Price usd={price.total} /></p>
                <p className="text-slate"><Price usd={price.perPerson} /> per person{price.unpriced > 0 && `, plus ${price.unpriced} ${price.unpriced === 1 ? "item" : "items"} priced in your quote`}</p>
                {tooLong && <p className="error-text mt-3">Trips can be up to {MAX_NIGHTS} nights. Remove a few to continue.</p>}
                <div className="mt-5 grid gap-2.5">
                  {tooLong ? <button type="button" disabled className="btn btn-go">Continue to booking</button> : <Link href="/book" className="btn btn-go">Continue to booking</Link>}
                  <button type="button" className="btn btn-plain" onClick={share}>Copy a link to this trip</button>
                  <a className="btn btn-plain" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Our trip to Malawi: ${window.location.origin}/plan?t=${encodeDraft(draft)}`)}`}>Send it on WhatsApp</a>
                </div>
                <p role="status" className="hint mt-2">{copied === "yes" && "Link copied. Anyone with it can open a copy of this trip."}{copied === "failed" && "Your browser blocked copying. Allow clipboard access and try again."}</p>
                <details className="mt-4 border-t border-line pt-4"><summary className="font-semibold">What makes up this price</summary><div className="mt-3"><EstimateLines estimate={price} /></div></details>
                <button type="button" className="link mt-4 text-[0.96rem]" onClick={() => { clearDraft(); setRemoved(null); }}>Clear my trip</button>
              </>
            )}
          </div>
          <MalawiMap destinations={catalog.destinations} route={draft.stops.map((s) => s.destination)} start={draft.start} end={draft.end} labels="route" title="Map of your route" className="mx-auto mt-8 h-[440px] w-auto overflow-visible" />
        </div>
      </aside>

      {!empty && (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-3 lg:hidden">
          <p className="leading-tight"><span className="block text-[0.9rem] text-slate">Estimate, {price.nights} nights</span><strong className="text-lg"><Price usd={price.total} /></strong></p>
          {!tooLong && <Link href="/book" className="btn btn-go">Continue</Link>}
        </div>
      )}
    </div>
  );
}

function AddStop({ catalog, onAdd }: { catalog: Catalog; onAdd: (stop: Stop) => void }) {
  const [slug, setSlug] = useState("");
  const add = () => {
    const place = catalog.destinations.find((d) => d.slug === slug);
    if (!place) return;
    onAdd({ destination: place.slug, nights: place.suggestedNights[0], stay: catalog.stays.find((s) => s.destination === place.slug)?.slug ?? null, activities: [] });
    setSlug("");
  };
  return (
    <div className="mt-6 flex flex-wrap items-end gap-3">
      <label className="field min-w-[220px] flex-1"><span className="label">Add a stop</span>
        <select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>
          <option value="">Choose a place</option>
          {(["North", "Central", "South"] as const).map((r) => <optgroup key={r} label={r}>{catalog.destinations.filter((d) => d.region === r).map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</optgroup>)}
        </select>
      </label>
      <button type="button" className="btn btn-plain" disabled={!slug} onClick={add}>Add stop</button>
    </div>
  );
}
