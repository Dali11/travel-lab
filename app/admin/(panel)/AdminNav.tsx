"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ openBookings, openEnquiries }: { openBookings: number; openEnquiries: number }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Bookings", count: openBookings, active: pathname === "/admin" || pathname.startsWith("/admin/bookings") },
    { href: "/admin/enquiries", label: "Messages", count: openEnquiries, active: pathname === "/admin/enquiries" },
    { href: "/admin/prices", label: "Prices", count: 0, active: pathname === "/admin/prices" },
    { href: "/admin/settings", label: "Settings", count: 0, active: pathname === "/admin/settings" },
  ];
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined} className="flex shrink-0 items-center gap-2 rounded-ctl px-3 py-2 font-medium hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:text-ink">
          {i.label}{i.count > 0 && <span className="rounded-full bg-cichlid px-2 text-[0.85rem] font-bold text-ink">{i.count}<span className="sr-only"> need attention</span></span>}
        </Link>
      ))}
    </nav>
  );
}
