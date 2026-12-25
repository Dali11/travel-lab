"use client";

import { unstable_isUnrecognizedActionError as isFromOlderVersion } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionState } from "./actions";

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  /** Ask this before running the action. */
  confirm?: string;
  /** Empty the fields once it has worked. */
  clearAfter?: boolean;
};

/**
 * A form around a server action, with the result shown inside it. It submits
 * by hand because React's own form actions clear every field afterwards, which
 * would throw away what was typed when there is an error.
 */
export function ActionForm({ action, children, className = "", confirm, clearAfter = false }: Props) {
  const [state, setState] = useState<ActionState>({});
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (confirm && !asking) return setAsking(true);
    setAsking(false);
    const form = event.currentTarget;
    const data = new FormData(form, (event.nativeEvent as SubmitEvent).submitter);
    start(async () => {
      const result = await action({}, data).catch((error) => ({
        error: isFromOlderVersion(error) ? "That was not saved, because the site was updated while this page was open. Copy anything you typed, then reload the page." : "That was not saved. Check your connection and try again.",
      }));
      setState(result);
      if (clearAfter && !("error" in result && result.error)) form.reset();
    });
  };

  return (
    <form className={className} onSubmit={submit}>
      {children}
      {asking && (
        <div role="alertdialog" aria-label={confirm} className="rounded-ctl bg-shoal p-4">
          <p className="font-semibold">{confirm}</p>
          <div className="mt-3 flex gap-2"><button className="btn btn-small bg-alert text-white">Yes, go ahead</button><button type="button" className="btn btn-plain btn-small" onClick={() => setAsking(false)}>No</button></div>
        </div>
      )}
      <p role="status" className={`empty:hidden ${state.error ? "error-text" : "font-semibold text-reef"}`}>{pending ? "Saving" : (state.error ?? state.done)}</p>
    </form>
  );
}
