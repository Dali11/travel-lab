import { SITE_NAME } from "./site";

/**
 * Email through Resend's HTTP API. Without RESEND_API_KEY and EMAIL_FROM the
 * site still works: messages are skipped, and bookings show in the admin area.
 */
export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export async function sendEmail(message: { to: string; subject: string; text: string; replyTo?: string }): Promise<boolean> {
  if (!isEmailConfigured() || !message.to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [message.to],
        subject: message.subject.replace(/[\r\n]+/g, " "),
        text: `${message.text}\n\n${SITE_NAME}`,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Email was not accepted:", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (error) {
    console.error("Email could not be sent:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Where new bookings and enquiries are announced. */
export const teamInbox = () => process.env.BOOKINGS_EMAIL ?? "";
