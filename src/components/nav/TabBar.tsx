"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tabs, type TabItem } from "@/config/navigation";
import { tabIcons } from "../icons";

export const isTabActive = (tab: TabItem, pathname: string) =>
  tab.href === "/" ? tab.match.includes(pathname) : tab.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

/** Phones & tablets: white bottom bar, Airbnb-style. Hidden on desktop (TopNav takes over). */
export function TabBar() {
  const pathname = usePathname();
  const items = tabs.filter((t) => t.enabled);

  return (
    <nav
      aria-label="Main"
      style={{ viewTransitionName: "tab-bar" }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden print:hidden"
    >
      <ul className="mx-auto flex h-[var(--tabbar-h)] max-w-[560px]">
        {items.map((tab) => {
          const active = isTabActive(tab, pathname);
          const Icon = tabIcons[tab.icon];
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                  active ? "text-brand-dark" : "text-faint hover:text-muted"
                }`}
              >
                <Icon className="size-6" strokeWidth={active ? 2.1 : 1.6} aria-hidden />
                <span className={`text-[11px] leading-none ${active ? "font-semibold" : "font-medium"}`}>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
