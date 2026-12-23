import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { property } from "@/config/property";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(property.siteUrl),
  title: { default: property.meta.title, template: `%s | ${property.name}` },
  description: property.meta.description,
  applicationName: property.name,
  appleWebApp: { capable: true, title: property.name, statusBarStyle: "default" },
  formatDetection: { telephone: true },
  openGraph: {
    type: "website",
    title: property.meta.title,
    description: property.meta.description,
    siteName: property.name,
    images: [{ url: "/images/listing/king-suite-mountain-views.jpg", alt: "The Mahoe king suite with mountain views" }],
  },
  /** A private guest guide (address, Wi-Fi): keep it out of search engines. */
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true, nosnippet: true },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Runs before first paint and is remembered on the device:
 *  - `?source=airbnb` hides content marked `data-hide-for="airbnb"` (OTA compliance)
 *  - `?stay=1br` / `?stay=2br` picks the unit: content marked `data-only-unit` for the
 *    other unit is hidden (both versions are prerendered). With no unit on this device yet,
 *    `data-unit-unset` shows the "Which did you book?" chooser on Home.
 */
const headScript = `(function(){try{var q=new URLSearchParams(location.search),d=document.documentElement;function r(k,p,ok){var v=q.get(p);if(v){v=v.toLowerCase();if(!ok||ok.test(v))localStorage.setItem(k,v)}return localStorage.getItem(k)}var s=r("mahoe_source","source");if(s)d.setAttribute("data-source",s);var u=r("mahoe_unit","stay",/^(1br|2br)$/);if(u)d.setAttribute("data-unit",u);else d.setAttribute("data-unit-unset","")}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="min-h-dvh bg-page font-sans text-ink">{children}</body>
    </html>
  );
}
