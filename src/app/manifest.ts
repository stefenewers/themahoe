import type { MetadataRoute } from "next";
import { brand, property } from "@/config/property";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: property.meta.title,
    short_name: property.name,
    description: property.meta.description,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: brand.pageBg,
    theme_color: brand.header,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
