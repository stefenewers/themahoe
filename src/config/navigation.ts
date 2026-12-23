/**
 * Bottom tab bar. Array-driven so Phase 2 can add e.g. a SERVICES / EXTRAS tab
 * (with `/services` or `/pay/*` routes) by appending one entry here.
 */
export type TabIcon = "home" | "info" | "map" | "search" | "services";

export interface TabItem {
  label: string;
  href: string;
  icon: TabIcon;
  /** Route prefixes that mark this tab as active. */
  match: string[];
  enabled: boolean;
}

export const features = {
  /** Phase 2: Stripe-powered extras, tipping, housekeeping, catering, rooftop requests. */
  services: false,
} as const;

export const tabs: TabItem[] = [
  { label: "Home", href: "/", icon: "home", match: ["/"], enabled: true },
  { label: "Info", href: "/info", icon: "info", match: ["/info"], enabled: true },
  { label: "Map", href: "/map", icon: "map", match: ["/map"], enabled: true },
  { label: "Search", href: "/search", icon: "search", match: ["/search"], enabled: true },
  { label: "Services", href: "/services", icon: "services", match: ["/services", "/pay"], enabled: features.services },
];
