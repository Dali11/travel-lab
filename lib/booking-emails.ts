import type { Booking } from "@/db/schema";
import { addEvent, bookingUrl, readSnapshot } from "./bookings";
import { addDays, formatDate } from "./dates";
import { isEmailConfigured, sendEmail, teamInbox } from "./email";
import { money } from "./pricing";
import { SITE_NAME, SITE_URL } from "./site";

/** Every email a customer gets about a booking, in the order they can happen. */
type Stage = "received" | "changeAsked" | "quoted" | "accepted" | "confirmed" | "cancelledByCustomer" | "cancelledByTeam" | "reopened" | "deposit" | "paid" | "refunded";

type Copy = {
  subject: string;
  heading: string;
  body: string;
  /** What happens next, when there is something. */
  next?: string;
  button: string;
  /** Which price to show: the site's estimate, the quote we sent, or none. */
  price?: "estimate" | "quote";
};

const copy: Record<Stage, Copy> = {
  received: {
    subject: "We have your trip request",
    heading: "We have your trip request",
    body: "Thank you for choosing Malawi. Your request has reached our team.",
    next: "We check rooms, transport and prices for your dates, then email you a quote. Nothing is booked and nothing is due until you accept it.",
    button: "View your request",
    price: "estimate",
  },
  changeAsked: {
    subject: "We have your change request",
    heading: "We have your change request",
    body: "Thank you for telling us what you would like to change.",
    next: "We will work it into your trip and email you a new quote. Nothing is due in the meantime.",
    button: "View your request",
  },
  quoted: {
    subject: "Your quote is ready",
    heading: "Your quote is ready",
    body: "We have checked your dates and put a price on your trip.",
    next: "Open your booking to accept the quote, ask for a change or cancel.",
    button: "Read your quote",
    price: "quote",
  },
  accepted: {
    subject: "You accepted your quote",
    heading: "You accepted your quote",
    body: "Thank you. We are now confirming each part of your trip.",
    next: "We will contact you about payment, and email you when everything is confirmed. Please wait for that email before you book anything you cannot change.",
    button: "View your booking",
    price: "quote",
  },
  confirmed: {
    subject: "Your trip is confirmed",
    heading: "Your trip is confirmed",
    body: "Everything on your trip is booked. We look forward to welcoming you to Malawi.",
    next: "Your dates and places are listed above. Reply to this email if anything looks wrong.",
    button: "View your trip",
    price: "quote",
  },
  cancelledByCustomer: {
    subject: "Your request is cancelled",
    heading: "Your request is cancelled",
    body: "We have cancelled your request, as you asked. If you change your mind, reply to this email.",
    button: "View your booking",
  },
  cancelledByTeam: {
    subject: "Your booking has been cancelled",
    heading: "Your booking has been cancelled",
    body: "We have cancelled this booking. Reply to this email if you have a question about it.",
    button: "View your booking",
  },
  reopened: {
    subject: "Your booking is open again",
    heading: "Your booking is open again",
    body: "We have reopened this booking.",
    next: "We will email you a quote.",
    button: "View your booking",
  },
  deposit: {
    subject: "We have your deposit",
    heading: "We have your deposit",
    body: "Thank you. We have recorded a deposit for your trip.",
    button: "View your booking",
  },
  paid: {
    subject: "Your trip is paid in full",
    heading: "Your trip is paid in full",
    body: "Thank you. We have recorded full payment for your trip.",
    button: "View your booking",
    price: "quote",
  },
  refunded: {
    subject: "Your refund is recorded",
    heading: "Your refund is recorded",
    body: "We have recorded a refund for your booking. Your bank decides how long it takes to reach you.",
    button: "View your booking",
  },
};

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function tripOf(booking: Booking) {
  const snapshot = readSnapshot(booking);
  const facts: [string, string][] = [
    ["Reference", booking.reference],
    ["Dates", `${formatDate(booking.startDate)} to ${formatDate(addDays(booking.startDate, booking.tripDurationDays - 1))}`],
    ["Travellers", snapshot ? [count(snapshot.draft.adults, "adult", "adults"), ...(snapshot.draft.children ? [count(snapshot.draft.children, "child", "children")] : [])].join(", ") : count(booking.travellerCount, "traveller", "travellers")],
  ];
  const stops = (snapshot?.stops ?? []).map((stop, i, all) => ({
    title: `${stop.place}, ${count(stop.nights, "night", "nights")}`,
    detail: [`From ${formatDate(addDays(booking.startDate, all.slice(0, i).reduce((sum, s) => sum + s.nights, 0)), false)}`, stop.stay, ...stop.activities].filter(Boolean).join(", "),
  }));
  return { facts, stops, unpriced: snapshot?.estimate.unpriced ?? 0 };
}

/** The finished email. `message` is what our team or the customer wrote with this step. */
export function bookingEmail(stage: Stage, booking: Booking, message = "") {
  const { subject, heading, body, next, button, price } = copy[stage];
  const { facts, stops, unpriced } = tripOf(booking);
  const url = booking.accessToken ? bookingUrl(booking, true) : `${SITE_URL}/booking`;

  if (price === "estimate" && booking.estimatedTotalUsd) facts.push(["Estimate", `${money(booking.estimatedTotalUsd)}${unpriced ? `, plus ${count(unpriced, "item", "items")} still to price` : ""}`]);
  if (price === "quote" && booking.finalTotalUsd) facts.push(["Total price", money(booking.finalTotalUsd)]);
  if (stage === "quoted" && booking.quoteExpires) facts.push(["Valid until", formatDate(booking.quoteExpires)]);
  const quoteLabel = stage === "changeAsked" || stage === "cancelledByCustomer" ? "Your message" : "From our team";

  const text = [
    `Hello ${booking.customerName},`,
    body,
    message && `${quoteLabel}:\n${message}`,
    facts.map(([label, value]) => `${label}: ${value}`).join("\n"),
    stops.length > 0 && `Your trip:\n${stops.map((s) => `- ${s.title}\n  ${s.detail}`).join("\n")}`,
    next && `What happens next:\n${next}`,
    `${button}:\n${url}`,
    `This link opens your booking without a password, so share it only with people you travel with.`,
    SITE_NAME,
  ].filter(Boolean).join("\n\n");

  // Tables and inline styles, because mail apps ignore most other layout.
  const row = (label: string, value: string) => `<tr><td style="padding:8px 16px 8px 0;border-top:1px solid #dedacf;color:#665d4c;vertical-align:top;white-space:nowrap">${escape(label)}</td><td style="padding:8px 0;border-top:1px solid #dedacf;font-weight:600">${escape(value)}</td></tr>`;
  const title = (value: string) => `<h2 style="margin:28px 0 8px;font-size:18px;line-height:1.3">${value}</h2>`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escape(subject)}</title></head>
<body style="margin:0;background:#ebf4fa">
<div style="display:none;max-height:0;overflow:hidden">${escape(next ?? body)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ebf4fa"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;color:#2a241a;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;text-align:left">
<tr><td style="padding:24px 28px 20px;border-bottom:4px solid #5da8d2"><img src="${SITE_URL}/brand/travel-lab-malawi-email.png" width="160" alt="${SITE_NAME}" style="display:block;border:0;font-size:20px;font-weight:700;color:#786c54"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">${escape(heading)}</h1>
<p style="margin:0 0 12px">Hello ${escape(booking.customerName)},</p>
<p style="margin:0 0 20px">${escape(body)}</p>
${message ? `<div style="margin:0 0 20px;padding:14px 16px;background:#ebf4fa"><p style="margin:0 0 4px;color:#665d4c;font-size:14px">${quoteLabel}</p><p style="margin:0">${escape(message).replace(/\r?\n/g, "<br>")}</p></div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${facts.map(([label, value]) => row(label, value)).join("")}</table>
${stops.length ? `${title("Your trip")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${stops.map((s) => `<tr><td style="padding:10px 0;border-top:1px solid #dedacf"><strong>${escape(s.title)}</strong><br><span style="color:#665d4c">${escape(s.detail)}</span></td></tr>`).join("")}</table>` : ""}
${next ? `${title("What happens next")}<p style="margin:0">${escape(next)}</p>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr><td style="background:#5da8d2;border-radius:8px"><a href="${escape(url)}" style="display:inline-block;padding:13px 22px;color:#2a241a;font-weight:700;text-decoration:none">${escape(button)}</a></td></tr></table>
<p style="margin:20px 0 0;color:#665d4c;font-size:14px">This link opens your booking without a password, so share it only with people you travel with.</p>
</td></tr></table>
</td></tr></table>
</body></html>`;

  return { subject: `${subject}, ${booking.reference}`, text, html };
}

/**
 * Emails the customer. If the mail service refuses it, the booking's history
 * says so, where only the team can see it, so someone can write by hand.
 */
export async function emailCustomer(stage: Stage, booking: Booking, message = "") {
  if (!isEmailConfigured()) return;
  const email = bookingEmail(stage, booking, message);
  if (await sendEmail({ to: booking.customerEmail, replyTo: teamInbox(), ...email })) return;
  try {
    await addEvent(booking.id, "team", `Could not email the customer: “${email.subject}”`, "Send them their booking link yourself.", true);
  } catch (error) {
    console.error("The failed email could not be noted:", error instanceof Error ? error.message : error);
  }
}
