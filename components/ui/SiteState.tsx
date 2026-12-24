"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { emptyDraft } from "@/lib/draft";
import { isCurrency, money, type Currency } from "@/lib/pricing";
import type { Draft, Rates } from "@/lib/catalog/types";

type SiteState = {
  /** False until the saved trip has been read from the browser. */
  ready: boolean;
  draft: Draft;
  setDraft: (next: Draft | ((current: Draft) => Draft)) => void;
  clearDraft: () => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  price: (usd: number) => string;
};

const Context = createContext<SiteState | null>(null);
const DRAFT_KEY = "travel-lab.trip.v1";
const CURRENCY_KEY = "travel-lab.currency";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked: the trip lives for this page only
  }
}
function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* as above */
  }
}

/** Shape check only. Pages with the catalogue at hand run the full parseDraft. */
function restore(): Draft {
  try {
    const saved = JSON.parse(read(DRAFT_KEY) ?? "null");
    if (saved && Array.isArray(saved.stops) && saved.stops.every((s: { activities?: unknown }) => s && Array.isArray(s.activities))) {
      return { ...emptyDraft, ...saved };
    }
  } catch {
    /* unreadable: start fresh */
  }
  return emptyDraft;
}

export function SiteStateProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  const [state, setState] = useState<{ ready: boolean; draft: Draft; currency: Currency }>({ ready: false, draft: emptyDraft, currency: "USD" });

  useEffect(() => {
    const saved = read(CURRENCY_KEY);
    // Saved state can only be read after hydration, or the markup would differ.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ ready: true, draft: restore(), currency: isCurrency(saved) ? saved : "USD" });
    const sync = (event: StorageEvent) => {
      if (event.key === DRAFT_KEY) setState((s) => ({ ...s, draft: restore() }));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (state.ready) write(DRAFT_KEY, JSON.stringify(state.draft));
  }, [state.ready, state.draft]);

  const setDraft = useCallback<SiteState["setDraft"]>((next) => {
    setState((s) => ({ ...s, draft: typeof next === "function" ? next(s.draft) : next }));
  }, []);
  const clearDraft = useCallback(() => setState((s) => ({ ...s, draft: emptyDraft })), []);
  const setCurrency = useCallback((currency: Currency) => {
    write(CURRENCY_KEY, currency);
    setState((s) => ({ ...s, currency }));
  }, []);

  const value = useMemo(
    () => ({ ...state, setDraft, clearDraft, setCurrency, price: (usd: number) => money(usd, state.currency, rates) }),
    [state, setDraft, clearDraft, setCurrency, rates],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSite(): SiteState {
  const value = useContext(Context);
  if (!value) throw new Error("useSite must be used inside SiteStateProvider");
  return value;
}

/** A USD amount in whichever currency the visitor picked. */
export function Price({ usd }: { usd: number }) {
  const { price } = useSite();
  return <span className="whitespace-nowrap">{price(usd)}</span>;
}
