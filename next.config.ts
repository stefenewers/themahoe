import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      /** Short links per listing: themahoe.com/1br and /2br (also usable in Hospitable templates). */
      { source: "/1br", destination: "/?stay=1br", permanent: false },
      { source: "/2br", destination: "/?stay=2br", permanent: false },
      /**
       * Printed QR codes in the apartment. Each card's QR encodes www.themahoe.com/qr/<name>
       * and must never change; if a page moves, change the destination here instead of
       * reprinting. Keep them non-permanent so phones don't cache the old destination.
       */
      { source: "/qr/guide", destination: "/", permanent: false }, // entry table: "Which did you book?"
      {
        source: "/qr/laundry", // laundry closet: washer + dryer
        destination: "/info/about-the-accommodation/appliance-instructions-information#topic-2891406",
        permanent: false,
      },
      {
        source: "/qr/hot-water", // water heater / bathrooms: "No hot water? Try this first"
        destination: "/info/about-the-accommodation/appliance-instructions-information#hot-water",
        permanent: false,
      },
    ];
  },
  /**
   * Private guest guide: keep every URL (pages, photos, JSON) out of search engines.
   * Crawling stays allowed on purpose: a crawler has to fetch a page to see "noindex",
   * and link previews (iMessage, WhatsApp, Slack) keep working.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
