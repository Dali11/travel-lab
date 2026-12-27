import type { Metadata } from "next";
import { photoSrc } from "./catalog/photos";
import type { PhotoId } from "./catalog/types";

export const SITE_NAME = "Travel Lab Malawi";
export const SITE_URL = (process.env.SITE_URL ?? "https://travel-lab.vercel.app").replace(/\/+$/, "");

/** Page details whose shared link shows this picture, in WhatsApp and elsewhere. */
export const withPhoto = (page: { title: string; description: string }, photo: PhotoId): Metadata => ({
  ...page,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_GB", ...page, images: [photoSrc(photo)] },
});
