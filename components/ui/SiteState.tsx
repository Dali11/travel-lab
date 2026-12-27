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
  /** Things the visitor has put aside, newest last. */
  saved: SavedId[];
  toggleSaved: (id: SavedId) => void;
};

export type SavedId = `${"trip" | "stay" | "activity"}:${string}`;

const Context = createContext<SiteState | null>(null);
const DRAFT_KEY = "travel-lab.trip.v1";
const CURRENCY_KEY = "travel-lab.currency";
const SAVED_KEY = "travel-lab.saved.v1";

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

function restoreSaved(): SavedId[] {
  try {
    const saved = JSON.parse(read(SAVED_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id): id is SavedId => typeof id === "string" && /^(trip|stay|activity):[\w-]+$/.test(id)) : [];
  } catch {
    return [];
  }
}

export function SiteStateProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  const [state, setState] = useState<{ ready: boolean; draft: Draft; currency: Currency; saved: SavedId[] }>({ ready: false, draft: emptyDraft, currency: "USD", saved: [] });

  useEffect(() => {
    const saved = read(CURRENCY_KEY);
    // Saved state can only be read after hydration, or the markup would differ.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ ready: true, draft: restore(), currency: isCurrency(saved) ? saved : "USD", saved: restoreSaved() });
    const sync = (event: StorageEvent) => {
      if (event.key === DRAFT_KEY) setState((s) => ({ ...s, draft: restore() }));
      if (event.key === SAVED_KEY) setState((s) => ({ ...s, saved: restoreSaved() }));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (state.ready) write(DRAFT_KEY, JSON.stringify(state.draft));
  }, [state.ready, state.draft]);

  useEffect(() => {
    if (state.ready) write(SAVED_KEY, JSON.stringify(state.saved));
  }, [state.ready, state.saved]);

  const setDraft = useCallback<SiteState["setDraft"]>((next) => {
    setState((s) => ({ ...s, draft: typeof next === "function" ? next(s.draft) : next }));
  }, []);
  const clearDraft = useCallback(() => setState((s) => ({ ...s, draft: emptyDraft })), []);
  const setCurrency = useCallback((currency: Currency) => {
    write(CURRENCY_KEY, currency);
    setState((s) => ({ ...s, currency }));
  }, []);

  const toggleSaved = useCallback((id: SavedId) => {
    setState((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] }));
  }, []);

  const value = useMemo(
    () => ({ ...state, setDraft, clearDraft, setCurrency, toggleSaved, price: (usd: number) => money(usd, state.currency, rates) }),
    [state, setDraft, clearDraft, setCurrency, toggleSaved, rates],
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
