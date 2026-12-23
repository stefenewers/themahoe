import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  /**
   * Private guest guide: keep every URL (pages, photos, JSON) out of search engines.
   * Crawling stays allowed on purpose: a crawler has to fetch a page to see "noindex",
   * and link previews (iMessage, WhatsApp, Slack) keep working.
   */
  /** Short links per listing: themahoe.com/1br and /2br (also usable in Hospitable templates). */
  async redirects() {
    return [
      { source: "/1br", destination: "/?stay=1br", permanent: false },
      { source: "/2br", destination: "/?stay=2br", permanent: false },
    ];
  },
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
