/**
 * Property photos: the listing photos imported from Airbnb (host captions, listing order)
 * by `npm run import:listing-photos`, plus a few extras that aren't on the listing.
 *
 * Each unit (two-bedroom / one-bedroom listing) gets its own photo order, hero and
 * photo tour, so the guide opens on the same photos the guest just saw on Airbnb.
 */
import data from "./listing-photos.json";
import type { Unit } from "@/config/property";

export interface PropertyPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

type Listing = {
  photos: Record<string, Omit<PropertyPhoto, "alt"> & { alt: string }>;
  units: Record<Unit, { id: string; caption: string }[]>;
};
const listing = data as Listing;

/** Captions for listing photos that have none on Airbnb. */
const fallbackAlt: Record<string, string> = {
  photo: "Wardrobe and the hallway door",
  "photo-2": "No smoking or vaping sign",
};

/**
 * Photos a unit's guests never see. The one-bedroom listing includes a shot of the
 * oval-sink bathroom, which the two-bedroom listing labels as the second bathroom
 * (locked on one-bedroom stays).
 */
const hiddenFor: Record<Unit, string[]> = {
  "2br": [],
  "1br": ["hair-dryer-toiletries-makeup-4"],
};

const extras = {
  "welcome-frame": { src: "/images/extra/welcome-frame.jpg", width: 768, height: 960, alt: "The Mahoe welcome frame with the guide's QR code" },
} satisfies Record<string, PropertyPhoto>;

/** Any photo by id (listing photo or extra). Throws so a stale id fails the build. */
export function photo(id: string, alt?: string): PropertyPhoto {
  if (id in extras) return extras[id as keyof typeof extras];
  const p = listing.photos[id];
  if (!p) throw new Error(`Unknown property photo "${id}". Re-check ids after npm run import:listing-photos.`);
  return { ...p, alt: alt || p.alt || fallbackAlt[id] || "The Mahoe" };
}

/** A unit's photos in its Airbnb listing order, with that listing's captions. */
export function unitPhotos(unit: Unit): PropertyPhoto[] {
  return listing.units[unit].filter((x) => !hiddenFor[unit].includes(x.id)).map((x) => photo(x.id, x.caption));
}

/** Lead photos: the listing's own first photos, in the same order. */
/** Home cover: the listing's own first photo for that unit. */
export const coverPhoto = (unit: Unit) => unitPhotos(unit)[0];

/* ---------- Photo tour rooms (grouped from the captions) ---------- */

export interface Room {
  id: string;
  title: string;
  caption: string;
  photos: PropertyPhoto[];
}

const roomRules: { id: string; title: string; caption: Record<Unit, string>; match: RegExp }[] = [
  { id: "more", title: "Around the apartment", caption: { "2br": "The little things", "1br": "The little things" }, match: /^hallway/i },
  { id: "bath", title: "Bathrooms", caption: { "2br": "An en-suite in the king suite, plus a second full bathroom", "1br": "A private en-suite attached to the king suite" }, match: /bathroom|en-suite with|shower|hair dryer|makeup cloths/i },
  { id: "second", title: "Second bedroom", caption: { "2br": "Two Twin XL beds and a Smart TV", "1br": "" }, match: /second bedroom|twin/i },
  { id: "suite", title: "King suite", caption: { "2br": "Mountain views, blackout blinds and an en-suite", "1br": "Mountain views, blackout blinds and an en-suite" }, match: /\bking\b|reading chair|closet|safe|luggage|wardrobe/i },
  { id: "rooftop", title: "Rooftop", caption: { "2br": "Shared pool and walking trail facing the Blue Mountains", "1br": "Shared pool and walking trail facing the Blue Mountains" }, match: /rooftop|pool|swim/i },
  { id: "balcony", title: "Balcony & views", caption: { "2br": "A bistro set, with views to the Blue Mountains", "1br": "A bistro set, with views to the Blue Mountains" }, match: /balcony/i },
  { id: "living", title: "Living room", caption: { "2br": "High ceilings, a 10-foot sofa and a 55-inch Smart TV", "1br": "High ceilings, a 10-foot sofa and a 55-inch Smart TV" }, match: /living room|smart tv|board games|books/i },
  { id: "kitchen", title: "Kitchen", caption: { "2br": "Fully equipped, with island seating and a coffee station", "1br": "Fully equipped, with island seating and a coffee station" }, match: /kitchen|appliances|coffee/i },
  { id: "laundry", title: "Laundry", caption: { "2br": "In-unit washer and dryer, iron and board", "1br": "In-unit washer and dryer, iron and board" }, match: /washer|laundry/i },
  { id: "building", title: "The building", caption: { "2br": "Gated, with 24/7 security and your own parking space", "1br": "Gated, with 24/7 security and your own parking space" }, match: /building|corridor|parking|airport/i },
  { id: "more", title: "Around the apartment", caption: { "2br": "The little things", "1br": "The little things" }, match: /./ },
];

/** Display order of rooms on the photo tour. */
const roomOrder = ["living", "kitchen", "suite", "second", "bath", "balcony", "rooftop", "laundry", "building", "more"];

export function rooms(unit: Unit): Room[] {
  const groups = new Map<string, PropertyPhoto[]>();
  for (const p of unitPhotos(unit)) {
    const rule = roomRules.find((r) => r.match.test(p.alt)) ?? roomRules[roomRules.length - 1];
    groups.set(rule.id, [...(groups.get(rule.id) ?? []), p]);
  }
  return roomOrder.flatMap((id) => {
    const rule = roomRules.find((r) => r.id === id)!;
    const photos = groups.get(id);
    if (!photos?.length) return [];
    const title = id === "bath" && unit === "1br" ? "En-suite bathroom" : rule.title;
    return [{ id, title, caption: rule.caption[unit], photos }];
  });
}

/* ---------- Section covers: a photo that says what the section is about ---------- */

/** Cover photo per guide category slug (all shared by both listings). */
export const categoryCovers: Record<string, PropertyPhoto> = {
  welcome: photo("welcome-frame"),
  "guest-guide-summary": photo("bright-living-room-high"),
  "before-you-leave-home": photo("private-airport-transfers-available", "The Onyx, seen from the street"),
  "arrival-information": photo("secure-gated-building-24"),
  "about-the-accommodation": photo("air-conditioned-living-room"),
  "wifi-internet-details": photo("55-inch-smart-tv"),
  "safety-info-rules": photo("photo-2"),
  "useful-contact-numbers": photo("king-bed-soft-linens"),
  "your-local-area-guide": photo("view-from-balcony-liguanea"),
  "check-out-instructions": photo("plenty-closet-space-luggage"),
  "book-again": photo("shared-rooftop-pool-blue"),
};
