import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/catalog/server";
import { isEmailConfigured, teamInbox } from "@/lib/email";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { ActionForm } from "../ActionForm";
import { changePassword, saveSettings } from "../actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const { rates, contactEmail, contactPhone, whatsapp } = await getSettings();
  const number = (name: string, label: string, value: number, hint?: string) => (
    <label className="field"><span className="label">{label}</span><input name={name} inputMode="decimal" required defaultValue={value} className="input" />{hint && <span className="hint mt-1 block">{hint}</span>}</label>
  );
  return (
    <div className="grid max-w-[760px] gap-6">
      <div>
        <h1 className="title-2">Settings</h1>
        <ActionForm action={saveSettings} className="panel mt-6 grid gap-6 p-5 sm:p-6">
          <h2 className="title-3">How estimates are worked out</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {number("transferPerHour", "Vehicle and driver, USD per hour", rates.transferPerHour, "Per vehicle of up to six people, fuel included.")}
            {number("likomaFlight", "Likoma flight, USD each way", rates.likomaFlight, "Per person, from Lilongwe.")}
            {number("likomaBoat", "Likoma boat, USD each way", rates.likomaBoat, "Per person, from Nkhata Bay.")}
            {number("childShare", "Child rate, % of the adult price", Math.round(rates.childShare * 100), "For rooms, under 12.")}
          </div>
          <h2 className="title-3 mt-4">Exchange rates</h2>
          <p className="-mt-3">Used when a visitor shows prices in another currency. One US dollar is worth:</p>
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {number("mwkPerUsd", "Kwacha", rates.mwkPerUsd)}
            {number("eurPerUsd", "Euros", rates.eurPerUsd)}
            {number("gbpPerUsd", "Pounds", rates.gbpPerUsd)}
            {number("zarPerUsd", "Rand", rates.zarPerUsd)}
          </div>
          <h2 className="title-3 mt-4">How customers reach you</h2>
          <p className="-mt-3">Shown on the contact page and at the bottom of every page. Leave a field empty to hide it.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field"><span className="label">Email address</span><input name="contactEmail" type="email" defaultValue={contactEmail} className="input" /></label>
            <label className="field"><span className="label">Phone</span><input name="contactPhone" type="tel" defaultValue={contactPhone} className="input" /></label>
            <label className="field"><span className="label">WhatsApp number</span><input name="whatsapp" type="tel" defaultValue={whatsapp} className="input" /></label>
          </div>
          <button className="btn btn-go sm:justify-self-start">Save settings</button>
        </ActionForm>
      </div>
      <section className="panel p-5 sm:p-6"><h2 className="title-3">Email is {isEmailConfigured() ? "on" : "off"}</h2><p className="mt-2">{isEmailConfigured() ? `Customers get emails about their booking. ${teamInbox() ? `New requests are announced to ${teamInbox()}.` : "Set BOOKINGS_EMAIL to be told about new requests."}` : "Nobody is notified by email. New requests still appear under Bookings. To turn it on, set SMTP_USER and SMTP_PASSWORD in the environment, then restart the site."}</p></section>
      <section className="panel p-5 sm:p-6">
        <h2 className="title-3">Password for {admin.username}</h2>
        <ActionForm action={changePassword} className="mt-4 grid max-w-[400px] gap-4" clearAfter>
          <label className="field"><span className="label">Current password</span><input name="current" type="password" required autoComplete="current-password" className="input" /></label>
          <label className="field"><span className="label">New password</span><input name="next" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" className="input" /><span className="hint mt-1 block">At least {MIN_PASSWORD_LENGTH} characters.</span></label>
          <button className="btn btn-plain justify-self-start">Change password</button>
        </ActionForm>
      </section>
    </div>
  );
}
