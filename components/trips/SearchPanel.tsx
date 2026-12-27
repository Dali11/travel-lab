"use client";

import { useState } from "react";

/** On phones, shows the search as one line until it is wanted, so the trips come first. */
export function SearchPanel({ summary, children }: { summary: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center justify-between gap-4 md:hidden">
        <p className="leading-snug">{summary}</p>
        <button type="button" className="btn btn-plain btn-small shrink-0" aria-expanded={open} aria-controls="trip-search" onClick={() => setOpen(!open)}>{open ? "Close" : "Change"}</button>
      </div>
      <div id="trip-search" className={open ? "max-md:arrive max-md:mt-5" : "max-md:hidden"}>{children}</div>
    </>
  );
}
