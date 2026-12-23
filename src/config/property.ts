/**
 * Central property configuration.
 *
 * Edit check-in / check-out times, name, address and links here — every page,
 * the Quick Stay Summary, the print view and metadata read from this file.
 * Secrets (Wi-Fi network / password) are NOT stored here: see `.env.example`.
 */
export const property = {
  name: "The Mahoe",
  unit: "Unit 501, The Onyx",
  address: {
    line1: "22 Wellington Dr",
    line2: "Kingston 6, Jamaica",
    full: "Unit 501, The Onyx, 22 Wellington Dr, Kingston 6, Jamaica",
  },
  location: { lat: 18.0149745, lng: -76.7618994 },
  timezone: "America/Jamaica",
  checkinTime: "4:00 PM",
  checkoutTime: "11:00 AM",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://themahoe.com",
  bookingLinks: {
    twoBedroom: "https://www.airbnb.com/h/themahoe",
    oneBedroom: "https://www.airbnb.com/h/themahoeja",
  },
  neighbourhood: "Kingston 6, Jamaica",
  building: "The Onyx",
  /** Listing facts for the default unit; per-unit facts live in `units` below. */
  facts: ["2 bedrooms", "King + 2 Twin XL (not joinable)", "2 baths", "Up to 6 guests"],
  hosts: [
    { name: "Stefen", role: "Co-host", photo: "/images/hosts/stefen.jpg" },
    { name: "Nadani", role: "Co-host", photo: "/images/hosts/nadani.jpg" },
  ],
  securityDesk: { label: "Building security", phone: "+18762211118", display: "+1 (876) 221-1118" },
  parkingSpace: "Basement space #2",
  doorCodeNote: "Your door code arrives in your Airbnb messages 24 hours before check-in, with a reminder 2 hours before.",
  meta: {
    title: "The Mahoe Guest Guidebook",
    description:
      "Welcome to The Mahoe. This digital guide is intended to help you get the most out of your stay. Everything you need to know, from the property to the surrounding area, is here at the touch of a button. Think of it like your own personal guidebook!",
  },
} as const;

/**
 * The apartment is listed twice on Airbnb: the whole two-bedroom, and a one-bedroom
 * (king suite + en-suite; the second bedroom and bathroom stay locked).
 * Guests see their unit via ?stay=1br / ?stay=2br (remembered on their device),
 * or the short links themahoe.com/1br and themahoe.com/2br.
 */
export type Unit = "2br" | "1br";
export const defaultUnit: Unit = "2br";
export const units: Record<Unit, { label: string; short: string; facts: string[]; listingUrl: string }> = {
  "2br": {
    label: "Two-bedroom",
    short: "2 bedrooms",
    facts: ["2 bedrooms", "King + 2 Twin XL (not joinable)", "2 baths", "Up to 6 guests"],
    listingUrl: property.bookingLinks.twoBedroom,
  },
  "1br": {
    label: "One-bedroom",
    short: "King suite",
    facts: ["1-bedroom king suite", "En-suite bath", "Up to 4 guests"],
    listingUrl: property.bookingLinks.oneBedroom,
  },
};

/** Brand tokens (mirrors the Touch Stay theme). */
export const brand = {
  tabBar: "#aa9586",
  header: "#8e766c",
  accent: "#3ed9cb",
  pageBg: "#f3f3f3",
  text: "#303133",
} as const;

/**
 * Field codes that may appear in guide content as `{{code}}`.
 * Resolved server-side by `resolveTokens()` in `src/lib/tokens.ts`.
 */
export const fieldCodes: Record<string, string> = {
  checkin_time: property.checkinTime,
  checkout_time: property.checkoutTime,
  guide_name: property.name,
};

export function directionsUrl(opts: { lat: number; lng: number; placeId?: string | null }) {
  const params = new URLSearchParams({ api: "1", destination: `${opts.lat},${opts.lng}` });
  if (opts.placeId) params.set("destination_place_id", opts.placeId);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
