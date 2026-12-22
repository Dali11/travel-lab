"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { sendEmail, teamInbox } from "@/lib/email";
import { clientIp, tooMany } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";
import { clean, isEmail } from "@/lib/text";
import { TOPICS } from "./topics";

export type ContactState = { sent?: boolean; error?: string; values?: Record<string, string> };

export async function sendEnquiry(_: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: clean(form.get("name"), 160),
    email: clean(form.get("email"), 254).toLowerCase(),
    topic: clean(form.get("topic"), 60),
    message: clean(form.get("message"), 3000),
  };
  if (clean(form.get("website"), 100)) return { sent: true };
  if (values.name.length < 2) return { error: "Enter your name.", values };
  if (!isEmail(values.email)) return { error: "Enter an email address we can reply to.", values };
  if (!TOPICS.includes(values.topic)) return { error: "Choose what your message is about.", values };
  if (values.message.length < 10) return { error: "Write a little more, so we can give you a useful answer.", values };
  if (tooMany(`enquiry:${clientIp(await headers())}`, 5, 60 * 60 * 1000)) return { error: "Too many messages from your connection. Try again in an hour.", values };

  try {
    await getDb().insert(enquiries).values(values);
  } catch (error) {
    console.error("Enquiry could not be saved:", error instanceof Error ? error.message : error);
    return { error: "Your message was not sent, because of a problem on our side. Try again in a few minutes.", values };
  }
  after(() =>
    sendEmail({ to: teamInbox(), replyTo: values.email, subject: `Message from ${values.name}: ${values.topic}`, text: `${values.message}\n\n${values.name}, ${values.email}\n${SITE_URL}/admin/enquiries` }),
  );
  return { sent: true };
}
