"use client";

import { createContext, useContext, useState } from "react";

export type PartyChoice = { startDate: string; adults: number; children: number };
const Context = createContext<[PartyChoice, (next: PartyChoice) => void] | null>(null);

/** Shares one choice of dates and people between the price box and the month prices. */
export function TripPartyProvider({ initial, children }: { initial: PartyChoice; children: React.ReactNode }) {
  const state = useState(initial);
  return <Context.Provider value={state}>{children}</Context.Provider>;
}

export function useTripParty() {
  const value = useContext(Context);
  if (!value) throw new Error("useTripParty must be used inside TripPartyProvider");
  return value;
}
