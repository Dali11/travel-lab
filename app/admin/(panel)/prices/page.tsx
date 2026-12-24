import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getFullCatalog } from "@/lib/catalog/server";
import { ActionForm } from "../ActionForm";
import { savePrice } from "../actions";

export const metadata: Metadata = { title: "Prices" };

export default async function PricesPage() {
  await requireAdmin();
  const { stays, activities, destinations } = await getFullCatalog();
  const row = "border-t border-line py-1";
  const summary = "flex list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden";
  const money = (n: number | null) => (n === null ? "In the quote" : `$${n}`);
  const buttons = (changed: boolean) => <div className="flex flex-wrap gap-2"><button className="btn btn-go btn-small">Save</button>{changed && <button name="intent" value="reset" className="btn btn-plain btn-small">Go back to the original</button>}</div>;

  return (
    <div className="max-w-[860px]">
      <h1 className="title-2">Prices</h1>
      <p className="mt-2">These feed the estimate that visitors see. Leave a price empty to show “priced in your quote”. The first prices are guide figures from other travel sites, so replace them with your own agreed rates.</p>
      <h2 className="title-3 mt-10 mb-3">Stays, per adult sharing, per night</h2>
      {stays.map((s) => (
        <details key={s.slug} className={row}>
          <summary className={summary}><span><strong className="font-semibold">{s.name}</strong> <span className="text-slate">{destinations.find((d) => d.slug === s.destination)?.name}{s.hidden && ", hidden"}</span></span><span className="text-right">{money(s.rate?.low ?? null)}{s.rate && s.rate.high !== s.rate.low && ` to $${s.rate.high}`}</span></summary>
          <ActionForm action={savePrice} key={JSON.stringify([s.rate, s.imageUrl, s.hidden])} className="grid gap-4 pt-1 pb-6">
            <input type="hidden" name="kind" value="stay" /><input type="hidden" name="slug" value={s.slug} />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field"><span className="label">December to June, USD</span><input name="low" inputMode="numeric" defaultValue={s.rate?.low ?? ""} className="input" /></label>
              <label className="field"><span className="label">July to November, USD</span><input name="high" inputMode="numeric" defaultValue={s.rate?.high ?? ""} className="input" /></label>
            </div>
            <label className="field"><span className="label">Photo address (optional)</span><input name="imageUrl" type="url" placeholder="https://" defaultValue={s.imageUrl ?? ""} className="input" /><span className="hint mt-1 block">Use a picture the lodge has given you permission to show.</span></label>
            <label className="flex items-center gap-3"><input type="checkbox" name="hidden" defaultChecked={s.hidden} className="size-5 accent-[var(--color-water)]" />Hide from the site</label>
            {buttons(s.changed)}
          </ActionForm>
        </details>
      ))}
      <h2 className="title-3 mt-12 mb-3">Activities, per person</h2>
      {activities.map((a) => (
        <details key={a.slug} className={row}>
          <summary className={summary}><span><strong className="font-semibold">{a.name}</strong>{a.hidden && <span className="text-slate"> hidden</span>}</span><span>{money(a.price)}</span></summary>
          <ActionForm action={savePrice} key={JSON.stringify([a.price, a.hidden])} className="grid gap-4 pt-1 pb-6">
            <input type="hidden" name="kind" value="activity" /><input type="hidden" name="slug" value={a.slug} />
            <label className="field max-w-[260px]"><span className="label">Price, USD</span><input name="low" inputMode="numeric" defaultValue={a.price ?? ""} className="input" /></label>
            <label className="flex items-center gap-3"><input type="checkbox" name="hidden" defaultChecked={a.hidden} className="size-5 accent-[var(--color-water)]" />Hide from the site</label>
            {buttons(a.changed)}
          </ActionForm>
        </details>
      ))}
    </div>
  );
}
