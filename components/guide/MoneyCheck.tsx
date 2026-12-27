"use client";

import { useSite } from "@/components/ui/SiteState";
import type { Rates } from "@/lib/catalog/types";
import { currencies, money, type Currency } from "@/lib/pricing";

/** Sets the currency for the whole site, and shows what small amounts are in kwacha. */
export function MoneyCheck({ rates }: { rates: Rates }) {
  const { currency, setCurrency } = useSite();
  const { symbol, rate } = currencies[currency];
  const shown = currency === "ZAR" ? [200, 500, 1000, 2000] : [10, 20, 50, 100];
  return (
    <div>
      <p className="label" id="see-prices">See prices in</p>
      <div className="grid grid-cols-4 gap-2" role="group" aria-labelledby="see-prices">
        {(["USD", "EUR", "GBP", "ZAR"] as Currency[]).map((c) => <button key={c} type="button" title={currencies[c].label} aria-pressed={currency === c} onClick={() => setCurrency(c)} className={`min-h-12 rounded-ctl font-semibold transition-colors ${currency === c ? "bg-ink text-white" : "bg-white hover:bg-shoal"}`}>{c}</button>)}
      </div>
      <dl className="mt-5 grid gap-2">
        {shown.map((amount) => <div key={amount} className="flex items-baseline justify-between gap-4 border-b border-ink/15 pb-2"><dt>{symbol}{amount.toLocaleString("en-GB")}</dt><dd className="text-[1.15rem] font-bold">about {money(amount / (rate ? rates[rate] : 1), "MWK", rates)}</dd></div>)}
      </dl>
    </div>
  );
}
