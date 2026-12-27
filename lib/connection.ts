import { unstable_isUnrecognizedActionError as isFromOlderVersion, unstable_rethrow } from "next/navigation";

/** True when a request never got through. Browsers report that as a TypeError. */
export const isLostConnection = (error: unknown) => error instanceof TypeError && /fetch|network|load failed/i.test(error.message);

/**
 * What to tell someone when a form got no answer. Without this, the whole page
 * would be replaced by the error page and what they typed would be lost.
 * Redirects also arrive as errors, so those are passed on.
 */
export function unanswered(error: unknown): string {
  unstable_rethrow(error);
  if (isFromOlderVersion(error)) return "This was not sent, because the site was updated while this page was open. Copy anything you typed, then reload the page.";
  if (isLostConnection(error)) return "We got no answer, so this may not have been sent. Check your connection and try again.";
  return "Something went wrong on our side. Try again in a few minutes.";
}
