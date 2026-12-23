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
    images: [{ url: "/images/property/primary-1.jpg", width: 1440, height: 960, alt: "The Mahoe, primary bedroom" }],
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
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * OTA compliance: `?source=airbnb` (remembered for the visit) hides content
 * marked `data-hide-for="airbnb"` before first paint.
 */
const otaScript = `(function(){try{var k="mahoe_source",p=new URLSearchParams(location.search).get("source");if(p)localStorage.setItem(k,p.toLowerCase());var s=localStorage.getItem(k);if(s)document.documentElement.setAttribute("data-source",s)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: otaScript }} />
      </head>
      <body className="min-h-dvh bg-page font-sans text-ink">{children}</body>
    </html>
  );
}
