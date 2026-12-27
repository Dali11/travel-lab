import type { PhotoId } from "@/lib/catalog/types";

/**
 * Facts travellers act on. Check them again before changing the date.
 *
 * Visas: evisa.gov.mw (public notice of 24 February 2026, and its FAQ for the
 * fee and the three working days), gov.uk, travel.gc.ca, travel.state.gov, and
 * visasnews.com (lists published 6 August 2026). Flights and times:
 * flightconnections.com and flightsfrom.com, December 2026.
 */
export const CHECKED = "27 December 2026";

export type Hub = { city: string; airline: string; time: string; lat: number; lng: number; side: "left" | "right" };
export const HUBS: Hub[] = [
  { city: "Addis Ababa", airline: "Ethiopian Airlines", time: "about 3 hr 50 min", lat: 8.98, lng: 38.8, side: "left" },
  { city: "Nairobi", airline: "Kenya Airways or Ethiopian Airlines", time: "about 2 hr 20 min", lat: -1.32, lng: 36.93, side: "right" },
  { city: "Johannesburg", airline: "Airlink", time: "about 2 hr 30 min", lat: -26.13, lng: 28.24, side: "right" },
];
export const LILONGWE = { lat: -13.79, lng: 33.78 };

/** Only countries a source names. Everyone else is sent to the portal. */
export const VISA_ON_ARRIVAL = ["Australia", "Belgium", "Canada", "France", "Germany", "Italy", "Japan", "United Kingdom", "United States"];
export const VISA_BEFORE_TRAVEL = ["Algeria", "Bangladesh", "China", "Egypt", "Ethiopia", "India", "Iran", "Morocco", "Nigeria", "Pakistan", "Russia", "Turkey", "Ukraine"];

export type Season = { name: string; title: string; months: number[]; text: string; note: string; photo: PhotoId; tint: string; strong: string };
export const SEASONS: Season[] = [
  { name: "May to August", title: "Dry and mild", months: [5, 6, 7, 8], text: "Clear days, with cold nights in the highlands. The bush thins out and animals gather by water. Mulanje can be misty.", note: "July and August are the busiest weeks.", photo: "village", tint: "#cfe6f3", strong: "#1d6a94" },
  { name: "September to November", title: "Hot and dry", months: [9, 10, 11], text: "The best game viewing of the year. The lake is at its warmest and clearest.", note: "Lodge rates are at their highest from July.", photo: "lake-umbrella", tint: "#f3dfb0", strong: "#84560a" },
  { name: "December to April", title: "Green and rainy", months: [12, 1, 2, 3, 4], text: "Mornings are often clear, the country turns green, birds arrive and tea is picked. Some park tracks close.", note: "Lower rates, and a 4x4 matters more.", photo: "highlands", tint: "#cfe5d8", strong: "#1a7457" },
];
export const seasonOf = (month: number) => SEASONS.find((s) => s.months.includes(month))!;
