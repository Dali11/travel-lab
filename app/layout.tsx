import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteStateProvider } from "@/components/ui/SiteState";
import { getSettings } from "@/lib/catalog/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const mona = localFont({
  src: "./fonts/mona-sans.woff2",
  variable: "--font-mona",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

/** Headlines. */
const newsreader = localFont({ src: "./fonts/newsreader.woff2", variable: "--font-newsreader", weight: "400 700", adjustFontFallback: "Times New Roman" });

const description = "Book a trip around Malawi: ready-made routes, lodges on the lake and in the parks, and guided activities, with a clear price estimate before you ask for a quote.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: book your trip around Malawi`, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_GB", description, images: ["/photos/lake-sailboats.jpg"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { rates } = await getSettings();
  return (
    <html lang="en-GB" className={`${mona.variable} ${newsreader.variable}`} data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-ctl focus:bg-ink focus:px-5 focus:py-3 focus:text-white">Skip to content</a>
        <SiteStateProvider rates={rates}>{children}</SiteStateProvider>
      </body>
    </html>
  );
}
