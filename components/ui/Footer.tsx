import Link from "next/link";
import { getSettings } from "@/lib/catalog/server";
import { contactLink, services } from "@/lib/services";
import { Logo } from "./Header";

const COLUMNS = [
  { title: "Book", links: [["/trips", "Ready-made trips"], ["/plan", "Plan your own"], ["/stays", "Places to stay"], ["/activities", "Activities"]] },
  { title: "Services", links: services.map((s) => [contactLink(s.topic), s.name]) },
  { title: "Prepare", links: [["/destinations", "Destinations"], ["/guide", "Travel guide"], ["/guide#visas", "Visas"], ["/guide#flights", "Flights"]] },
  { title: "Help", links: [["/booking", "Find my booking"], ["/how-booking-works", "How booking works"], ["/saved", "Saved"], ["/contact", "Contact"], ["/about", "About"]] },
];

export async function Footer() {
  const { contactEmail, contactPhone, whatsapp } = await getSettings();
  return (
    <footer className="no-print on-dark mt-24 bg-deep text-white">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-4 lg:grid-cols-[1.5fr_1fr_1.1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-4 lg:col-span-1">
          <Logo onDark className="h-20" />
          <p className="mt-4 max-w-xs text-white/80">Trips, stays and activities in Malawi, with the flights, visas and transfers around them.</p>
          <div className="mt-4 grid justify-items-start gap-1">
            {contactEmail && <a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
            {contactPhone && <a className="link" href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}>{contactPhone}</a>}
            {whatsapp && <a className="link" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>WhatsApp</a>}
          </div>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-base">{column.title}</h2>
            <ul className="mt-3 grid gap-1">
              {column.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="inline-block py-1 text-white/80 hover:text-white hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-1 py-5 text-[0.9rem] text-white/70"><p>© {new Date().getFullYear()} Travel Lab Malawi</p><p>Prices on this site are estimates until you receive a quote.</p></div>
      </div>
    </footer>
  );
}
