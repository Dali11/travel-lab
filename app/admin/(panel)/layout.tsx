import type { Metadata } from "next";
import Link from "next/link";
import { count, eq, inArray } from "drizzle-orm";
import { Logo } from "@/components/ui/Header";
import { getDb } from "@/db";
import { bookings, enquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "../login/actions";
import { ActionForm } from "./ActionForm";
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
        <div className="wrap flex items-center gap-x-8 py-3">
          <Link href="/admin"><Logo onDark className="h-10" /></Link>
          <AdminNav openBookings={open.n} openEnquiries={unread.n} />
          <div className="ml-auto flex items-center gap-4 text-[0.96rem]">
            <Link href="/" className="hover:underline">View site</Link>
            <ActionForm action={signOut} busy="Signing out" className="relative [&>p]:absolute [&>p]:top-full [&>p]:right-0 [&>p]:z-50 [&>p]:mt-3 [&>p]:w-64 [&>p]:rounded-ctl [&>p]:bg-white [&>p]:p-3 [&>p]:shadow-lg"><button className="hover:underline" title={`Signed in as ${admin.username}`}>Sign out</button></ActionForm>
          </div>
        </div>
      </header>
      <main id="main" className="wrap pt-6 pb-32 md:pt-9 md:pb-20">{children}</main>
    </>
  );
}
