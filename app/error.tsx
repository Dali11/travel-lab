"use client";

import { isLostConnection } from "@/lib/connection";
import { unstable_isUnrecognizedActionError as isFromOlderVersion } from "next/navigation";

export default function ErrorPage({ error }: { error: unknown }) {
  // The page was open while a new version of the site went live.
  const updated = isFromOlderVersion(error);
  const offline = isLostConnection(error) || (error instanceof Error && error.name === "ChunkLoadError");
  return (
    <main id="main" className="wrap min-h-[60vh] py-20">
      <h1 className="title-1">{updated ? "This page is out of date" : "This page did not load"}</h1>
      <p className="mt-4 max-w-[52ch] text-lg">
        {updated ? "We updated the site while you had this page open, so your last step was not saved. Reload the page and do it again." : offline ? "The connection was lost before everything arrived. Check it, then reload the page." : "Something went wrong on our side."} A trip you are planning is still saved in this browser.
      </p>
      <button type="button" className="btn btn-go mt-7" onClick={() => window.location.reload()}>Reload the page</button>
    </main>
  );
}
