import { today } from "@/lib/dates";
import { MAX_PARTY } from "@/lib/draft";
import { interestLabels } from "@/lib/catalog/view";
import type { Destination } from "@/lib/catalog/types";

type Values = { to?: string; interest?: string; start?: string; nights?: number; adults?: number; children?: number };

/** A plain GET form, so searches work without JavaScript and can be shared. */
export function SearchForm({ destinations, values = {}, short = false }: { destinations: Destination[]; values?: Values; /** Leaves out the interest and the party on phones, to fit the first screen. */ short?: boolean }) {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <form action="/trips" className="grid grid-cols-2 items-end gap-x-3 gap-y-3 sm:gap-y-4 lg:grid-cols-[1.5fr_1.3fr_1.2fr_0.9fr_0.75fr_0.75fr_auto]">
      <label className="field col-span-2 sm:col-span-1">
        <span className="label">Going to</span>
        <select name="to" defaultValue={values.to ?? ""} className="input">
          <option value="">Anywhere in Malawi</option>
          {(["North", "Central", "South"] as const).map((region) => (
            <optgroup key={region} label={region}>
              {destinations.filter((d) => d.region === region).map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label className={`field col-span-2 sm:col-span-1 ${short ? "max-sm:hidden" : ""}`}>
        <span className="label">Interested in</span>
        <select name="interest" defaultValue={values.interest ?? ""} className="input">
          <option value="">Everything</option>
          {Object.entries(interestLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="label">Start date</span>
        <input type="date" name="start" min={today()} defaultValue={values.start} className="input" suppressHydrationWarning />
      </label>
      <label className="field">
        <span className="label">Nights</span>
        <select name="nights" defaultValue={values.nights ?? ""} className="input">
          <option value="">Any</option>
          {[2, 4, 6, 8, 10, 14].map((n) => <option key={n} value={n}>About {n}</option>)}
        </select>
      </label>
      <label className={`field ${short ? "max-sm:hidden" : ""}`}>
        <span className="label">Adults</span>
        <select name="adults" defaultValue={values.adults ?? 2} className="input">{range(1, MAX_PARTY).map((n) => <option key={n}>{n}</option>)}</select>
      </label>
      <label className={`field ${short ? "max-sm:hidden" : ""}`}>
        <span className="label">Children</span>
        <select name="children" defaultValue={values.children ?? 0} className="input">{range(0, 10).map((n) => <option key={n}>{n}</option>)}</select>
      </label>
      <button className="btn btn-go col-span-2 lg:col-span-1">Find trips</button>
    </form>
  );
}
