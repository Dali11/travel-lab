import { createHash } from "node:crypto";
import type { NextConfig } from "next";

/**
 * Forms are sent to addresses that Next.js makes from this key. It picks a new
 * key for every build, which breaks the forms on every page that was open when
 * the site was updated. A key from ADMIN_SECRET stays the same between builds.
 */
if (!process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY && process.env.ADMIN_SECRET) {
  process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY = createHash("sha256").update(`server-actions:${process.env.ADMIN_SECRET}`).digest("base64");
}

const nextConfig: NextConfig = {
  images: {
    // Photos of lodges added in the admin area are shown unoptimised, so no
    // remote hosts need to be listed here. The site's own photos are in /public.
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1200, 1600, 2000],
    imageSizes: [96, 160, 256, 384],
  },
  /** Addresses from before the redesign. */
  async redirects() {
    const old: Record<string, string> = {
      "likoma": "likoma-island", "mount-mulanje": "mulanje", "liwonde-national-park": "liwonde", "nyika-national-park": "nyika",
      "zomba-plateau": "zomba", "mua-mission": "dedza", "lake-malawi-national-park": "cape-maclear",
    };
    const moved = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      ...Object.entries(old).map(([from, to]) => moved(`/places/${from}`, `/destinations/${to}`)),
      ...["cape-maclear", "nkhata-bay", "salima", "livingstonia", "dedza", "lilongwe", "blantyre"].map((s) => moved(`/places/${s}`, `/destinations/${s}`)),
      moved("/places/:slug*", "/destinations"),
      moved("/discover", "/destinations"),
      moved("/map", "/destinations"),
      moved("/hotels/pumulani-lodge", "/stays/pumulani"),
      moved("/hotels/zomba-forest-lodge", "/stays/zomba-forest-lodge"),
      moved("/hotels/:slug*", "/stays"),
      moved("/experiences/:slug*", "/activities"),
      moved("/flights", "/guide"),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // The booking address holds the customer's private key.
      { source: "/booking/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default nextConfig;
