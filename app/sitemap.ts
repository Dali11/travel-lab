import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog/server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { trips, stays, activities, destinations } = await getCatalog();
  const paths = [
    "", "/trips", "/stays", "/activities", "/destinations", "/plan", "/services", "/guide", "/how-booking-works", "/about", "/contact",
    ...trips.map((x) => `/trips/${x.slug}`),
    ...stays.map((x) => `/stays/${x.slug}`),
    ...activities.map((x) => `/activities/${x.slug}`),
    ...destinations.map((x) => `/destinations/${x.slug}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
