import {
  AirVent,
  Car,
  DoorOpen,
  KeyRound,
  Phone,
  Sun,
  Trash2,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";

/**
 * Home page shortcuts for guests already at (or on their way to) the apartment.
 * Each one opens a guide topic by its exact title, so renaming a topic in
 * guidebook.json means updating it here too (the build fails loudly if not).
 */

/** "In the apartment": one tile per part of the home, in this order. */
export const apartmentShortcuts: { label: string; icon: LucideIcon; topic: string }[] = [
  { label: "Getting in", icon: KeyRound, topic: "Access Codes / Instructions" },
  { label: "Wi-Fi", icon: Wifi, topic: "WiFi / Internet Details" },
  { label: "AC & fans", icon: AirVent, topic: "Heating & Cooling" },
  { label: "Kitchen", icon: Utensils, topic: "Kitchen Equipment" },
  { label: "Laundry", icon: WashingMachine, topic: "Laundry Appliances" },
  { label: "TV", icon: Tv, topic: "Television" },
  { label: "Pool & gym", icon: Waves, topic: "Pool / Gym / Yoga" },
  { label: "Balcony", icon: Sun, topic: "Balcony / Chairs / Smoking" },
  { label: "Parking", icon: Car, topic: "Parking" },
  { label: "Trash", icon: Trash2, topic: "Trash & Waste Disposal" },
  { label: "Check-out", icon: DoorOpen, topic: "Check-out Process" },
  { label: "Emergencies", icon: Phone, topic: "Emergency Phone Numbers" },
];

/** The FAQ topic, and which of its numbered questions "Quick answers" shows, in this order. */
export const faqTopic = "Things you may want to know!";
export const faqPicks = [13, 14, 17, 19, 25, 10, 8, 22, 30, 37];

/** Photo tour rooms that get a "how to use" link to their guide topic. */
export const roomGuides: Record<string, { label: string; topic: string }> = {
  living: { label: "AC, fans & TV", topic: "Heating & Cooling" },
  kitchen: { label: "Using the kitchen", topic: "Kitchen Equipment" },
  laundry: { label: "Using the washer & dryer", topic: "Laundry Appliances" },
  balcony: { label: "Balcony rules", topic: "Balcony / Chairs / Smoking" },
  rooftop: { label: "Pool & gym hours and rules", topic: "Pool / Gym / Yoga" },
  building: { label: "Getting into the building", topic: "Community Access & Security" },
};

/** "What this place offers": each amenity opens its guide topic. */
export const amenityTopics: Record<string, string> = {
  "Rooftop pool (shared)": "Pool / Gym / Yoga",
  "Gym & walking trail": "Pool / Gym / Yoga",
  "Fast Wi-Fi + Starlink backup": "WiFi / Internet Details",
  "Air conditioning in every room": "Heating & Cooling",
  "Washer & dryer in unit": "Laundry Appliances",
  "Fully equipped kitchen": "Kitchen Equipment",
  "Keurig coffee station": "Kitchen Equipment",
  "Fire TVs in every room": "Television",
  "Covered parking, space #2": "Parking",
  "Gated building with security": "Community Access & Security",
};
