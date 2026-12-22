import { cache } from "react";
import { getDb, isDbConfigured } from "@/db";
import { app_settings, catalog_overrides } from "@/db/schema";
import { activities } from "./activities";
import { destinations } from "./destinations";
import { defaultRates } from "./settings";
import { stays } from "./stays";
import { trips } from "./trips";
import type { Catalog, Rates } from "./types";

export type SiteSettings = { rates: Rates; contactEmail: string; contactPhone: string; whatsapp: string };

const RATE_KEYS = Object.keys(defaultRates) as (keyof Rates)[];

/**
 * Settings the operator has changed, over the defaults. The public site must
 * stay up without a database, so a failed read falls back and is logged.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const settings: SiteSettings = { rates: { ...defaultRates }, contactEmail: "", contactPhone: "", whatsapp: "" };
  if (!isDbConfigured()) return settings;
  try {
    const rows = await getDb().select().from(app_settings);
    const saved = new Map(rows.map((row) => [row.key, row.value]));
    for (const key of RATE_KEYS) {
      const value = Number(saved.get(`rate.${key}`));
      if (saved.has(`rate.${key}`) && Number.isFinite(value) && value >= 0) settings.rates[key] = value;
    }
    settings.contactEmail = saved.get("contact.email") ?? "";
    settings.contactPhone = saved.get("contact.phone") ?? "";
    settings.whatsapp = saved.get("contact.whatsapp") ?? "";
  } catch (error) {
    console.error("Could not read settings, using defaults:", error instanceof Error ? error.message : error);
  }
  return settings;
});

/** Full catalogue with overrides applied, including hidden items (admin use). */
export const getFullCatalog = cache(async () => {
  const { rates } = await getSettings();
  let overrides: (typeof catalog_overrides.$inferSelect)[] = [];
  if (isDbConfigured()) {
    try {
      overrides = await getDb().select().from(catalog_overrides);
    } catch (error) {
      console.error("Could not read catalogue changes, using defaults:", error instanceof Error ? error.message : error);
    }
  }
  const find = (kind: string, slug: string) => overrides.find((o) => o.kind === kind && o.slug === slug);
  return {
    destinations,
    trips,
    rates,
    stays: stays.map((stay) => {
      const o = find("stay", stay.slug);
      if (!o) return { ...stay, hidden: false, changed: false };
      return {
        ...stay,
        rate: o.priceLow === null ? null : { low: o.priceLow, high: o.priceHigh ?? o.priceLow },
        imageUrl: o.imageUrl,
        hidden: o.hidden,
        changed: true,
      };
    }),
    activities: activities.map((activity) => {
      const o = find("activity", activity.slug);
      if (!o) return { ...activity, hidden: false, changed: false };
      return { ...activity, price: o.priceLow, hidden: o.hidden, changed: true };
    }),
  };
});

/** Drops the operator-only flags before anything reaches the browser. */
function publicItem<T extends { hidden: boolean; changed: boolean }>(item: T): Omit<T, "hidden" | "changed"> {
  const copy: Partial<T> = { ...item };
  delete copy.hidden;
  delete copy.changed;
  return copy as Omit<T, "hidden" | "changed">;
}

/** What visitors see: hidden stays and activities are gone, also from trips. */
export const getCatalog = cache(async (): Promise<Catalog> => {
  const full = await getFullCatalog();
  const visibleStays = full.stays.filter((s) => !s.hidden);
  const visibleActivities = full.activities.filter((a) => !a.hidden);
  return {
    destinations: full.destinations,
    rates: full.rates,
    stays: visibleStays.map(publicItem),
    activities: visibleActivities.map(publicItem),
    trips: full.trips.map((trip) => ({
      ...trip,
      stops: trip.stops.map((stop) => ({
        ...stop,
        stay: visibleStays.some((s) => s.slug === stop.stay) ? stop.stay : null,
        activities: stop.activities.filter((slug) => visibleActivities.some((a) => a.slug === slug)),
      })),
    })),
  };
});
