import type { Metadata } from "next";
import Link from "next/link";
import { count, eq, inArray } from "drizzle-orm";
import { Logo } from "@/components/ui/Header";
import { getDb } from "@/db";
import { bookings, enquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "../login/actions";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: { default: "Bookings", template: "%s | Travel Lab admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [[open], [unread]] = await Promise.all([
    getDb().select({ n: count() }).from(bookings).where(inArray(bookings.status, ["pending", "accepted"])),
    getDb().select({ n: count() }).from(enquiries).where(eq(enquiries.handled, false)),
  ]);
  return (
    <>
      <header className="no-print on-dark bg-deep text-white">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-2 py-3">
          <Link href="/admin"><Logo onDark className="h-10" /></Link>
          <div className="order-last w-full md:order-none md:w-auto"><AdminNav openBookings={open.n} openEnquiries={unread.n} /></div>
          <div className="ml-auto flex items-center gap-4 text-[0.96rem]">
            <Link href="/" className="hover:underline">View site</Link>
            <form action={signOut}><button className="hover:underline" title={`Signed in as ${admin.username}`}>Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main" className="wrap py-9 pb-20">{children}</main>
    </>
  );
}
