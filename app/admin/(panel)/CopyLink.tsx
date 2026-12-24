"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [note, setNote] = useState("");
  return (
    <>
      <button type="button" className="btn btn-plain btn-small" onClick={() => navigator.clipboard.writeText(url).then(() => setNote("Copied."), () => setNote(url))}>Copy customer’s booking link</button>
      <p role="status" className="hint mt-1 break-all">{note}</p>
    </>
  );
}
