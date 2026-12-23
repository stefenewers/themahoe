import type { Service } from "@/lib/commerce/types";
import { photo } from "./property-photos";

/**
 * Guest extras catalog (Phase 2 preview).
 * Prices are placeholders: they show as "Coming soon" until `commerce.livePayments` is enabled in src/config/commerce.ts.
 */
export const services: Service[] = [
  {
    slug: "grocery-prestock",
    title: "Fridge stocked on arrival",
    tagline: "Walk in to breakfast, snacks and cold drinks",
    group: "arrival",
    image: photo("modern-appliances-full-size"),
    description: [
      "Skip the supermarket run after your flight. We shop at a local supermarket and have everything put away before you arrive.",
      "Choose a ready-made pack or send us your own list. Receipts are included, so you only pay for what we buy plus a small service fee.",
    ],
    options: [
      { id: "essentials", label: "Essentials pack", priceCents: 7500, description: "Water, juice, eggs, bread, butter, fruit, milk & creamer" },
      { id: "breakfast", label: "Breakfast & snacks", priceCents: 12000, description: "Essentials plus cereal, yogurt, cheese, crackers, local snacks" },
      { id: "custom", label: "Your own list", priceCents: null, description: "Send your list. We'll confirm the total before buying" },
    ],
    quantity: "once",
    needsDate: false,
    payment: { airbnb: "airbnb-request", direct: "stripe" },
    notes: ["Order at least 48 hours before check-in.", "Final total matches your receipt."],
  },
  {
    slug: "airport-transfer",
    title: "Private airport transfer",
    tagline: "A driver waiting at arrivals, straight to the gate",
    group: "arrival",
    image: photo("private-airport-transfers-available"),
    description: [
      "A vetted private driver meets you at Norman Manley International (KIN) and drives you directly to The Onyx. At the gate, every guest checks in with security, who confirm your names against the list you sent us before arrival.",
      "Air-conditioned vehicle, luggage help, and local tips on the way in.",
    ],
    options: [
      { id: "kin-one-way", label: "KIN → The Mahoe", priceCents: 6000 },
      { id: "kin-round", label: "Round trip (KIN)", priceCents: 11000 },
      { id: "mbj", label: "Montego Bay (MBJ)", priceCents: null, description: "Long-distance transfer, quoted per trip" },
    ],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "airbnb-request", direct: "stripe" },
    notes: ["Book at least 24 hours ahead with your flight number.", "Waiting time for delayed flights is included."],
  },
  {
    slug: "early-check-in",
    title: "Early check-in or late check-out",
    tagline: "More time to settle in or slow down",
    group: "arrival",
    image: photo("king-suite-mountain-views"),
    description: [
      "Standard check-in is {{checkin_time}} and check-out is {{checkout_time}}. When the calendar and cleaning schedule allow, we're happy to give you more time.",
      "Send a request and we'll confirm as early as we can, usually the day before.",
    ],
    options: [
      { id: "early", label: "Early check-in", priceCents: null },
      { id: "late", label: "Late check-out", priceCents: null },
    ],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "request-only", direct: "request-only" },
    notes: ["Not possible when guests arrive or leave the same day.", "Security can't admit you early unless we've approved it."],
  },
  {
    slug: "housekeeping",
    title: "Mid-stay housekeeping",
    tagline: "Fresh linens, towels and a full refresh",
    group: "during",
    image: photo("king-bed-soft-linens"),
    description: [
      "Our housekeeping team changes the linens and towels, cleans the kitchen and bathrooms, and takes out the trash.",
      "Staying more than 7 nights? Housekeeping is complimentary, and we'll message you to pick a day.",
    ],
    options: [
      { id: "refresh", label: "Full refresh", priceCents: 6500 },
      { id: "linens", label: "Linen & towel change only", priceCents: 3500 },
    ],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "airbnb-request", direct: "stripe" },
    notes: ["Visits happen between 8:00 AM and 5:00 PM.", "Complimentary for stays longer than 7 nights."],
  },
  {
    slug: "private-chef",
    title: "Private chef at home",
    tagline: "Jamaican or international dinner, cooked in your kitchen",
    group: "during",
    image: photo("fully-equipped-kitchen-island"),
    description: [
      "Celebrate with a private dinner in the apartment: jerk lobster, curry goat, fresh fish or a menu built around you.",
      "Tell us the date, party size and any dietary needs. We'll connect you with a chef we trust and coordinate building access.",
    ],
    options: [{ id: "dinner", label: "Dinner request", priceCents: null, description: "Menus and quotes come directly from the chef" }],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "request-only", direct: "request-only" },
    notes: ["Book at least 3 days ahead.", "Quiet hours begin at 10:00 PM."],
    partners: [
      {
        name: "Chef Chris",
        what: "Private chef for in-home dining",
        links: [
          { label: "Instagram", href: "https://www.instagram.com/chefchrissb/" },
          { label: "Call", href: "tel:+18764474205" },
        ],
      },
    ],
  },
  {
    slug: "celebrations",
    title: "Celebration setup",
    tagline: "Balloons, flowers and cake waiting when you walk in",
    group: "during",
    image: photo("private-balcony-bistro-set"),
    description: [
      "Birthday, anniversary or proposal? Our local partners create room styling, balloon installations, florals and custom cakes.",
      "Book with them directly, then send us a request so we can let the setup team into the building.",
    ],
    options: [{ id: "access", label: "Arrange setup access", priceCents: null }],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "request-only", direct: "request-only" },
    notes: ["Setups must follow building rules and quiet hours.", "We're not affiliated with these vendors."],
    partners: [
      {
        name: "Balloon High",
        what: "Decor setups, balloon installations, romantic room styling",
        links: [
          { label: "Book", href: "https://form.jotform.com/251556710334857" },
          { label: "Instagram", href: "https://www.instagram.com/balloonhigh/" },
          { label: "Call", href: "tel:+18765219995" },
        ],
      },
      {
        name: "The Flour Girl",
        what: "Custom cakes and desserts",
        links: [
          { label: "Website", href: "http://www.theflourgirlja.com/" },
          { label: "Call", href: "tel:+18762774776" },
        ],
      },
      {
        name: "Dough Jamaica",
        what: "Artisan desserts and sweet treats",
        links: [
          { label: "Website", href: "http://www.doughjamaica.com/" },
          { label: "Call", href: "tel:+18765751600" },
        ],
      },
      {
        name: "KW Bloom Box",
        what: "Floral arrangements and gift boxes",
        links: [
          { label: "Email", href: "mailto:orders@kwbloombox.com" },
          { label: "Call", href: "tel:+18766696635" },
        ],
      },
    ],
  },
  {
    slug: "rooftop",
    title: "Rooftop time request",
    tagline: "A quiet sunset swim or photos with the Blue Mountains",
    group: "during",
    image: photo("swim-view-over-kingston"),
    description: [
      "The rooftop pool, gym and walking trail are shared with residents and open to you throughout your stay.",
      "Planning photos or a small, quiet moment up there? Send a request and we'll check with building management first.",
    ],
    options: [{ id: "request", label: "Rooftop request", priceCents: null }],
    quantity: "once",
    needsDate: true,
    payment: { airbnb: "request-only", direct: "request-only" },
    notes: ["Subject to building management approval.", "Gatherings, parties and events aren't permitted on the rooftop."],
  },
  {
    slug: "thank-the-team",
    title: "Thank the team",
    tagline: "Leave a tip for the housekeepers who looked after you",
    group: "thanks",
    image: photo("makeup-cloths-thoughtful-extras"),
    description: [
      "Our housekeepers take care of every detail of your stay. If they made it special, you can leave a tip. It's entirely optional.",
    ],
    options: [
      { id: "tip-10", label: "$10", priceCents: 1000 },
      { id: "tip-20", label: "$20", priceCents: 2000 },
      { id: "tip-50", label: "$50", priceCents: 5000 },
    ],
    quantity: "once",
    needsDate: false,
    payment: { airbnb: "stripe", direct: "stripe" },
    notes: ["Tips are optional and never expected."],
  },
];

export const serviceGroups: { id: Service["group"]; title: string; subtitle: string }[] = [
  { id: "arrival", title: "Before you arrive", subtitle: "Land, walk in, relax" },
  { id: "during", title: "During your stay", subtitle: "Make it yours" },
  { id: "thanks", title: "Say thanks", subtitle: "Optional, always appreciated" },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
