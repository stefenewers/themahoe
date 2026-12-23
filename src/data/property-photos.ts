/** Curated property photos (from the Airbnb/Hospitable listing shoot) in public/images/property/. */
export interface PropertyPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

const p = (file: string, width: number, height: number, alt: string): PropertyPhoto => ({
  src: `/images/property/${file}.jpg`,
  width,
  height,
  alt,
});

export const rooms: { id: string; title: string; caption: string; photos: PropertyPhoto[] }[] = [
  {
    id: "living",
    title: "Living room",
    caption: "High ceilings, a 10-foot sofa and a 55-inch Smart TV",
    photos: [
      p("living-2", 1440, 960, "Living room with sofa, coffee table and Jamaican art prints"),
      p("living-3", 1440, 960, "Bright living room with balcony doors and ceiling fan"),
      p("living-4", 1440, 960, "Living room looking toward the balcony and city views"),
      p("living-5", 1440, 960, "Living room with Smart TV and olive tree"),
      p("living-6", 720, 960, "Sectional sofa and round wooden coffee table"),
      p("living-1", 640, 960, "Corner of the sofa with cushions"),
      p("living-7", 640, 960, "Sofa detail with olive tree"),
      p("living-8", 1440, 960, "Entry hallway into the living room"),
    ],
  },
  {
    id: "kitchen",
    title: "Kitchen",
    caption: "Fully equipped, with a coffee station and island seating",
    photos: [
      p("kitchen-1", 1440, 960, "White kitchen with island and three stools"),
      p("kitchen-2", 1440, 960, "Kitchen with pendant lights and stainless appliances"),
      p("kitchen-3", 1440, 960, "Kitchen and stainless steel fridge"),
      p("kitchen-4", 768, 960, "Coffee station drawer with pods and tea"),
    ],
  },
  {
    id: "primary",
    title: "King suite",
    caption: "Memory foam king, blackout blinds and an en-suite",
    photos: [
      p("primary-1", 1440, 960, "King bedroom with large windows and city view"),
      p("primary-2", 1440, 960, "King bed with abstract art and sunlight"),
      p("primary-5", 1440, 960, "King suite with Smart TV and luggage rack"),
      p("primary-6", 1440, 960, "King suite with ceiling fan and wardrobe"),
      p("primary-7", 640, 960, "Accent chair and side table"),
      p("primary-8", 640, 960, "Reading chair by the window"),
    ],
  },
  {
    id: "second",
    title: "Second bedroom",
    caption: "Two Twin XL memory foam beds",
    photos: [
      p("second-2", 1438, 960, "Second bedroom with two twin beds and tropical prints"),
      p("second-1", 1440, 960, "Twin beds with fresh linens"),
      p("second-3", 1280, 960, "Second bedroom with Smart TV"),
      p("second-4", 1440, 960, "Twin beds and open wardrobe"),
    ],
  },
  {
    id: "bath",
    title: "Bathrooms",
    caption: "Walk-in showers and double vanities",
    photos: [
      p("bath-4", 1440, 960, "Bathroom with vessel sink and walk-in shower"),
      p("bath-3", 640, 960, "Double vanity with wood slat wall"),
      p("bath-1", 640, 960, "Vanity with round mirrors"),
      p("bath-2", 640, 960, "Glass walk-in shower"),
      p("bath-5", 640, 960, "Shower with toiletries"),
      p("bath-6", 640, 960, "Second bathroom shower"),
    ],
  },
  {
    id: "balcony",
    title: "Balcony & views",
    caption: "Table for two, with views to the Blue Mountains",
    photos: [
      p("balcony-1", 640, 960, "Balcony table and chairs overlooking Kingston"),
      p("balcony-3", 1440, 960, "Balcony door opening to mountain views"),
      p("balcony-4", 1440, 960, "View over Kingston to the Blue Mountains"),
      p("balcony-5", 1440, 960, "Treetop view of the neighbourhood"),
      p("balcony-6", 1440, 960, "Panoramic view from the balcony"),
    ],
  },
  {
    id: "rooftop",
    title: "Rooftop pool & gym",
    caption: "Shared rooftop pool, gym and walking trail",
    photos: [
      p("rooftop-1", 738, 960, "Rooftop pool with mountain backdrop"),
      p("rooftop-3", 740, 960, "Rooftop pool and deck"),
      p("rooftop-2", 540, 960, "Pool and the Blue Mountains"),
      p("rooftop-5", 1440, 960, "Rooftop deck and walking trail"),
      p("rooftop-6", 1440, 960, "Covered rooftop terrace"),
    ],
  },
  {
    id: "building",
    title: "The Onyx",
    caption: "A secure, gated residence with 24-hour security",
    photos: [
      p("building-1", 1440, 960, "The Onyx building exterior"),
      p("building-2", 640, 960, "Landscaped entrance stairs"),
      p("building-3", 768, 960, "Lobby doors"),
      p("building-4", 1440, 960, "Residential hallway"),
      p("building-5", 768, 960, "Assigned basement parking space #2"),
    ],
  },
  {
    id: "details",
    title: "Details",
    caption: "The little things",
    photos: [
      p("details-1", 640, 960, "Console table with Jamaica prints"),
      p("details-2", 768, 960, "The Mahoe welcome frame"),
      p("details-3", 768, 960, "Wooden tic-tac-toe board"),
      p("details-4", 768, 960, "Ceramic vases and a magazine"),
      p("details-5", 768, 960, "Hand soap and dish"),
      p("details-6", 768, 960, "Makeup towels"),
      p("details-7", 768, 960, "In-room safe"),
      p("details-8", 768, 960, "Washer, dryer and utility sink"),
      p("details-9", 768, 960, "Reed diffuser and tissues"),
      p("details-10", 768, 960, "No smoking or vaping sign"),
    ],
  },
];

const byFile = new Map(rooms.flatMap((r) => r.photos).map((ph) => [ph.src.split("/").pop()!.replace(".jpg", ""), ph]));
export const photo = (file: string): PropertyPhoto => {
  const ph = byFile.get(file);
  if (!ph) throw new Error(`Unknown property photo ${file}`);
  return ph;
};

/** The listing's lead photos: same first photo as the Airbnb listing for a seamless handoff. */
export const heroPhotos: PropertyPhoto[] = [
  photo("primary-1"),
  photo("living-2"),
  photo("kitchen-1"),
  photo("rooftop-1"),
  photo("balcony-1"),
  photo("second-2"),
  photo("bath-4"),
  photo("building-1"),
];

/** Cover photo per guide category slug. */
export const categoryCovers: Record<string, PropertyPhoto> = {
  welcome: photo("details-1"),
  "guest-guide-summary": photo("details-2"),
  "before-you-leave-home": photo("building-2"),
  "arrival-information": photo("building-1"),
  "about-the-accommodation": photo("living-2"),
  "wifi-internet-details": photo("living-4"),
  "safety-info-rules": photo("details-7"),
  "useful-contact-numbers": photo("details-9"),
  "your-local-area-guide": photo("balcony-4"),
  "check-out-instructions": photo("primary-5"),
  "book-again": photo("rooftop-3"),
};
