"use client";

import { useState } from "react";

/** Opens the phone's own share sheet, with WhatsApp and the rest. Elsewhere it copies the link. */
export function ShareButton({ title }: { title: string }) {
  const [done, setDone] = useState<"copied" | "failed" | null>(null);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title, url }).catch(() => {}); // closing the sheet is not a failure
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setDone("copied");
    } catch {
      setDone("failed");
    }
  };
  return (
    <>
      <button type="button" className="btn btn-plain btn-small" onClick={share}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 10V1.5M4.8 4.5 8 1.5l3.200 3M3 8v6h10V8" /></svg>
        Share
      </button>
      <span role="status" className="hint">{done === "copied" && "Link copied"}{done === "failed" && "Copying was blocked. Copy the address from your browser instead."}</span>
    </>
  );
}
