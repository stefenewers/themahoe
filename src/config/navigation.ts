/**
 * Primary navigation: bottom tab bar on phones/tablets, top bar on desktop.
 * Array-driven, so adding or hiding a section is one entry here.
 */
export type TabIcon = "home" | "guide" | "map" | "extras" | "search";

export interface TabItem {
  label: string;
  href: string;
  icon: TabIcon;
  /** Route prefixes that mark this tab as active. */
  match: string[];
  enabled: boolean;
}

export const features = {
  /** Guest extras (Phase 2). Shown as a design preview until payments go live. */
  services: true,
} as const;

export const tabs: TabItem[] = [
  { label: "Home", href: "/", icon: "home", match: ["/"], enabled: true },
  { label: "Guide", href: "/info", icon: "guide", match: ["/info", "/photos"], enabled: true },
  { label: "Map", href: "/map", icon: "map", match: ["/map"], enabled: true },
  { label: "Extras", href: "/services", icon: "extras", match: ["/services", "/pay"], enabled: features.services },
  { label: "Search", href: "/search", icon: "search", match: ["/search"], enabled: true },
];
