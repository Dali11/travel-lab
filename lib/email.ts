import nodemailer from "nodemailer";
import { SITE_NAME } from "./site";

/**
 * Email goes out one of two ways:
 * - through a mailbox, with SMTP_USER and SMTP_PASSWORD (Gmail unless SMTP_HOST says otherwise)
 * - through Resend, with RESEND_API_KEY and EMAIL_FROM on a verified domain. Used first when both are set.
 * With neither, the site still works: messages are skipped, and bookings show in the admin area.
 */
export type EmailMessage = { to: string; subject: string; text: string; html?: string; replyTo?: string };

const usesResend = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
const usesMailbox = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASSWORD);
export const isEmailConfigured = () => usesResend() || usesMailbox();

const sender = () => process.env.EMAIL_FROM || { name: SITE_NAME, address: process.env.SMTP_USER ?? "" };

/** Where new bookings and enquiries are announced. */
export const teamInbox = () => process.env.BOOKINGS_EMAIL || (usesMailbox() ? process.env.SMTP_USER! : "");

/** A failure that trying again would not fix, such as a wrong password. */
class Refused extends Error {}

async function throughResend(message: EmailMessage) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      reply_to: message.replyTo || undefined,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return;
  const reason = `${res.status} ${await res.text().catch(() => "")}`;
  throw res.status === 429 || res.status >= 500 ? new Error(reason) : new Refused(reason);
}

async function throughMailbox(message: EmailMessage) {
  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    // Never send the password over a connection that is not encrypted.
    requireTLS: port !== 465,
    // Google shows app passwords in groups of four, and people paste the spaces.
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_HOST ? process.env.SMTP_PASSWORD : process.env.SMTP_PASSWORD!.replace(/\s/g, "") },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  try {
    // An address object, so nothing in the address can add a second recipient.
    await transport.sendMail({ from: sender(), to: { name: "", address: message.to }, subject: message.subject, text: message.text, html: message.html, replyTo: message.replyTo || undefined });
  } catch (error) {
    const { code, responseCode = 0 } = error as { code?: string; responseCode?: number };
    if (code === "EAUTH" || responseCode >= 500) throw new Refused(error instanceof Error ? error.message : String(error));
    throw error;
  } finally {
    transport.close();
  }
}

/** Sends one email, trying three times. True only when the mail service accepted it. */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  if (!isEmailConfigured() || !message.to) return false;
  const clean = { ...message, subject: message.subject.replace(/[\r\n]+/g, " ") };
  for (let attempt = 1; ; attempt++) {
    try {
      await (usesResend() ? throughResend(clean) : throughMailbox(clean));
      return true;
    } catch (error) {
      console.error(`Email was not sent (try ${attempt}):`, error instanceof Error ? error.message : error);
      if (error instanceof Refused || attempt === 3) return false;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}
