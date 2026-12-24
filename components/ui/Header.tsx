"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { currencies, nightsOf, type Currency } from "@/lib/pricing";
import { LOGO_GLOBE, LOGO_PLANE, LOGO_SWOOSH, LOGO_WORDS } from "./logo-paths";
import { useSite } from "./SiteState";

const NAV = [
  { href: "/trips", label: "Trips" },
  { href: "/stays", label: "Stays" },
  { href: "/activities", label: "Activities" },
  { href: "/destinations", label: "Destinations" },
  { href: "/guide", label: "Travel guide" },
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

export function Header() {
  const pathname = usePathname();
  const { ready, draft, currency, setCurrency } = useSite();
  const [open, setOpen] = useState(false);
  const nights = ready ? nightsOf(draft) : 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-[68px] items-center gap-6">
        <Link href="/" aria-label="Travel Lab Malawi home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav aria-label="Main" className="ml-4 hidden gap-1 lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}
              className="rounded-ctl px-3 py-2 text-[0.98rem] font-medium hover:bg-shoal aria-[current=page]:text-water aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/booking" className="hidden px-2 text-[0.98rem] font-medium hover:underline xl:block">Find my booking</Link>
          <div className="hidden sm:block">{currencyPicker}</div>
          <Link href="/plan" className="btn btn-go btn-small">
            {nights > 0 ? <>My trip<span className="font-medium">{nights} {nights === 1 ? "night" : "nights"}</span></> : "Plan a trip"}
          </Link>
          <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M5 5l14 14M19 5 5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="wrap max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-line pt-2 pb-6 lg:hidden">
          {[...NAV, { href: "/booking", label: "Find my booking" }, { href: "/contact", label: "Contact" }].map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={active(item.href) ? "page" : undefined} className="block border-b border-line py-3.5 text-lg font-semibold aria-[current=page]:text-water">
              {item.label}
            </Link>
          ))}
          <div className="mt-5 flex items-center gap-3 sm:hidden"><span>Show prices in</span>{currencyPicker}</div>
        </nav>
      )}
    </header>
  );
}
