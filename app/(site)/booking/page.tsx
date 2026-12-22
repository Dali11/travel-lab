import type { Metadata } from "next";
import Link from "next/link";
import { LookupForm } from "@/components/booking/LookupForm";
import { PageHead } from "@/components/ui/PageHead";

export const metadata: Metadata = { title: "Find my booking", description: "See your quote, ask for a change or check the status of your trip." };

export default function FindBookingPage() {
  return (
    <>
      <PageHead title="Find my booking"><p>See where your trip stands, read your quote and reply to it.</p></PageHead>
      <div className="wrap"><LookupForm /><p className="mt-8">Lost your reference? <Link href="/contact" className="link">Contact us</Link> from the email address you booked with.</p></div>
    </>
  );
}
