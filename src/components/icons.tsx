import {
  BookOpen,
  Car,
  Compass,
  Dumbbell,
  FileText,
  Hand,
  Heart,
  House,
  Info,
  KeyRound,
  Landmark,
  ListOrdered,
  Luggage,
  Map,
  MapPin,
  Phone,
  Salad,
  Search,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Star,
  Ticket,
  Utensils,
  Waves,
  Wifi,
  Wine,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIcon } from "@/data/types";
import type { TabIcon } from "@/config/navigation";

export const categoryIcons: Record<CategoryIcon, LucideIcon> = {
  hand: Hand,
  file: FileText,
  numbers: ListOrdered,
  key: KeyRound,
  house: House,
  wifi: Wifi,
  "book-open": BookOpen,
  phone: Phone,
  pin: MapPin,
  suitcase: Luggage,
  star: Star,
};

export const tabIcons: Record<TabIcon, LucideIcon> = {
  home: House,
  guide: Compass,
  map: Map,
  extras: Sparkles,
  search: Search,
};

/** Icons for Local Area Guide subcategories (fallback banners & map markers). */
export const subcategoryIcons: Record<string, LucideIcon> = {
  "getting-around": Car,
  "bars-nightlife": Wine,
  "beaches-rivers": Waves,
  "entertainment-activities": Ticket,
  "grocery-shopping": ShoppingCart,
  "local-favorites": Heart,
  restaurants: Utensils,
  "body-movement": Dumbbell,
  "healthy-eats": Salad,
  "spa-self-care": Sparkles,
  "getting-connected": Smartphone,
  "nearby-embassies-diplomatic-missions": Landmark,
};

export function CategoryGlyph({ icon, className }: { icon: CategoryIcon; className?: string }) {
  const Icon = categoryIcons[icon] ?? Info;
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}
