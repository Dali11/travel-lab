import type { Metadata } from "next";
import { Planner } from "@/components/plan/Planner";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog } from "@/lib/catalog/server";

export const metadata: Metadata = { title: "Plan your trip", description: "Build a route around Malawi and see drive times and an estimated price as you go." };

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const [{ t }, catalog] = await Promise.all([searchParams, getCatalog()]);
  return (
    <>
      <PageHead title="Plan your trip"><p>Set your dates, add places and choose rooms. Your trip is saved in this browser as you go.</p></PageHead>
      <Planner catalog={catalog} shared={typeof t === "string" && t.length < 6000 ? t : null} />
    </>
  );
}
