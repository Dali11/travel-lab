import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/BookingForm";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";

export const metadata: Metadata = { title: "Book your trip", robots: { index: false } };

export default async function BookPage() {
  return (
    <>
      <PageHead title="Book your trip" />
      <BookingForm catalog={await getCatalog()} />
    </>
  );
}
