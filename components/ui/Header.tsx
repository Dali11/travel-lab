"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { currencies, nightsOf, type Currency } from "@/lib/pricing";
import { contactLink, services } from "@/lib/services";
import { LOGO_GLOBE, LOGO_PLANE, LOGO_SWOOSH, LOGO_WORDS } from "./logo-paths";
import { Heart } from "./Heart";
import { useSite } from "./SiteState";

const NAV = [
  { href: "/trips", label: "Trips" },
  { href: "/stays", label: "Stays" },
  { href: "/activities", label: "Activities" },
  { href: "/destinations", label: "Destinations" },
  { href: "/services", label: "Services" },
  { href: "/guide", label: "Travel guide" },
];

/** The phone menu, in the order someone books: the trip, the help around it, then their booking. */
const MENU = [
  { title: "Book", links: [["/trips", "Ready-made trips"], ["/plan", "Plan your own trip"], ["/stays", "Places to stay"], ["/activities", "Activities"], ["/destinations", "Destinations"]] },
  { title: "Services", links: services.map((s) => [contactLink(s.topic), s.name]) },
  { title: "Help", links: [["/booking", "Find my booking"], ["/how-booking-works", "How booking works"], ["/guide", "Travel guide"], ["/about", "About us"], ["/contact", "Contact"]] },
];

export function Logo({ onDark = false, className = "h-11 md:h-12" }: { onDark?: boolean; className?: string }) {
  return (
    <svg viewBox="145 310 1290 464" className={`w-auto ${className}`} role="img" aria-label="Travel Lab Malawi" fillRule="evenodd">
      <g transform="translate(130 300)">
        <path d={LOGO_GLOBE} fill={onDark ? "#cfc6ae" : "#b3a88c"} />
        <path d={LOGO_SWOOSH} fill="#5da8d2" />
        <path d={LOGO_PLANE} fill="#5da8d2" />
      </g>
      <path d={LOGO_WORDS} fill={onDark ? "#fff" : "#786c54"} />
    </svg>
  );
}

export function Header({ phone = "", whatsapp = "" }: { phone?: string; whatsapp?: string }) {
  const pathname = usePathname();
  const { ready, draft, currency, setCurrency, saved } = useSite();
  // On the home page the header starts clear, over the flight, and turns white once the page moves.
  const [moved, setMoved] = useState(false);
  const clear = pathname === "/" && !moved;
  useEffect(() => {
    const check = () => setMoved(window.scrollY > 24);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const nights = ready ? nightsOf(draft) : 0;

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const currencyPicker = (
    <label className="flex items-center gap-2 text-[0.94rem]">
      <span className="sr-only">Show prices in</span>
      <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="input !min-h-10 !w-auto !border-line !py-1 !text-[0.94rem]">
        {Object.entries(currencies).map(([code, c]) => <option key={code} value={code} aria-label={c.label}>{code}</option>)}
      </select>
    </label>
  );

  return (
    <header className={`no-print top-0 z-40 border-b transition-colors duration-300 ${pathname === "/" ? "fixed inset-x-0" : "sticky"} ${clear ? "on-dark border-white/20 text-white" : "border-line bg-white"}`}>
      <div className="wrap flex h-[68px] items-center gap-3 sm:gap-6">
        <Link href="/" aria-label="Travel Lab Malawi home" className="shrink-0"><Logo onDark={clear} className="h-10 sm:h-11 md:h-12" /></Link>
        <nav aria-label="Main" className="hidden lg:flex xl:ml-4 xl:gap-1">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}
              className="rounded-ctl px-2.5 py-2 text-[0.96rem] whitespace-nowrap xl:px-3 font-medium hover:bg-sky/20 aria-[current=page]:text-water aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <Link href="/booking" className="hidden px-2 text-[0.96rem] font-medium whitespace-nowrap hover:underline xl:block">Find my booking</Link>
          <div className={`hidden sm:block ${clear ? "input-clear" : ""}`}>{currencyPicker}</div>
          <Link href="/saved" aria-label={saved.length ? `Saved, ${saved.length} ${saved.length === 1 ? "item" : "items"}` : "Saved"} aria-current={active("/saved") ? "page" : undefined} className="relative grid size-10 place-items-center rounded-ctl hover:bg-sky/20 aria-[current=page]:text-water">
            <Heart filled={active("/saved")} />
            {saved.length > 0 && <span aria-hidden="true" className="absolute top-0 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-water px-1 text-[0.72rem] leading-none font-bold text-white">{saved.length}</span>}
          </Link>
          <Link href="/plan" className="btn btn-go btn-small whitespace-nowrap max-sm:!px-3">
            {nights > 0 ? <>My trip<span className="font-medium max-sm:sr-only">{nights} {nights === 1 ? "night" : "nights"}</span></> : "Plan a trip"}
          </Link>
          <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-haspopup="dialog" aria-label="Open menu" onClick={() => menu.current?.showModal()}>
            <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          </button>
        </div>
      </div>

      <dialog ref={menu} aria-label="Menu" className="menu m-0 h-dvh max-h-none w-full max-w-none flex-col bg-white text-ink open:flex lg:hidden">
        <div className="wrap flex h-[68px] shrink-0 items-center justify-between border-b border-line">
          <Link href="/" aria-label="Travel Lab Malawi home" onClick={close}><Logo /></Link>
          <button type="button" autoFocus className="-mr-2 grid size-11 place-items-center" aria-label="Close menu" onClick={close}>
            <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
          </button>
        </div>
        <div className="wrap flex-1 overflow-y-auto overscroll-contain pt-5 pb-8">
          {MENU.map((group, i) => (
            <nav key={group.title} aria-label={group.title} className={i ? "mt-6 border-t border-line pt-5" : ""}>
              <h2 className="text-[0.94rem] font-medium text-slate">{group.title}</h2>
              <ul className={i ? "mt-1 grid grid-cols-2 gap-x-4" : "mt-1"}>
                {group.links.map(([href, label]) => (
                  <li key={href}><Link href={href} onClick={close} aria-current={active(href) ? "page" : undefined} className={`flex items-center leading-tight aria-[current=page]:text-water ${i ? "min-h-11 py-2 font-medium" : "min-h-11 text-[1.35rem] font-bold [font-stretch:110%]"}`}>{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="shrink-0 border-t border-line bg-shoal">
          <div className="wrap flex flex-wrap items-center gap-3 py-3">
            {whatsapp ? <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} className="btn btn-go btn-small">WhatsApp us</a> : phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="btn btn-go btn-small">Call us</a>}
            <div className="ml-auto flex items-center gap-2 text-[0.94rem]"><span aria-hidden="true">Prices in</span>{currencyPicker}</div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
