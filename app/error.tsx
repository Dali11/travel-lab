"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="wrap min-h-[60vh] py-20">
      <h1 className="title-1">This page did not load</h1>
      <p className="mt-4 max-w-[52ch] text-lg">Something went wrong on our side. A trip you are planning is still saved in this browser.</p>
      <button type="button" className="btn btn-go mt-7" onClick={reset}>Try again</button>
    </main>
  );
}
