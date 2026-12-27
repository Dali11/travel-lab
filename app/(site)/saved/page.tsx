import type { Metadata } from "next";
import { SavedList } from "@/components/saved/SavedList";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";

export const metadata: Metadata = { title: "Saved", robots: { index: false } };

export default async function SavedPage() {
  return (
    <>
      <PageHead title="Saved"><p>Compare what you have saved side by side. The list is kept in this browser.</p></PageHead>
      <SavedList catalog={await getCatalog()} />
    </>
  );
}
