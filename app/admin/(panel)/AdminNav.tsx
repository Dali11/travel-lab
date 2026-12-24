"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icons = {
  bookings: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  messages: "M4 5h16v11H11l-4 4v-4H4z",
  prices: "M4 12V4h8l8 8-8 8zM8.5 8.5h.01",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
};

/** A bar at the bottom of the screen on phones, and links in the header on wider screens. */
export function AdminNav({ openBookings, openEnquiries }: { openBookings: number; openEnquiries: number }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Bookings", icon: icons.bookings, count: openBookings, active: pathname === "/admin" || pathname.startsWith("/admin/bookings") },
    { href: "/admin/enquiries", label: "Messages", icon: icons.messages, count: openEnquiries, active: pathname === "/admin/enquiries" },
    { href: "/admin/prices", label: "Prices", icon: icons.prices, count: 0, active: pathname === "/admin/prices" },
    { href: "/admin/settings", label: "Settings", icon: icons.settings, count: 0, active: pathname === "/admin/settings" },
  ];
  return (
    <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 bg-deep px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] md:static md:flex md:gap-1 md:p-0">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined} className="group flex flex-col items-center gap-0.5 rounded-ctl py-1 text-[0.82rem] font-medium md:flex-row md:gap-2 md:px-3 md:py-2 md:text-base md:hover:bg-white/10 md:aria-[current=page]:bg-white md:aria-[current=page]:text-ink">
          <span className="relative grid h-8 w-14 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-sky group-aria-[current=page]:text-ink md:h-auto md:w-auto md:group-aria-[current=page]:bg-transparent">
            <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={i.icon} /></svg>
            {i.count > 0 && <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-white px-1 text-center text-[0.78rem] leading-5 font-bold text-ink ring-2 ring-deep md:hidden" aria-hidden="true">{i.count}</span>}
          </span>
          {i.label}
          {i.count > 0 && <span className="sr-only rounded-full bg-sky px-2 text-[0.85rem] font-bold text-ink md:not-sr-only md:px-2">{i.count}<span className="sr-only"> need attention</span></span>}
        </Link>
      ))}
    </nav>
  );
}
