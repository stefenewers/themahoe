"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { tabs } from "@/config/navigation";
import { Logo } from "../brand/Logo";
import { ShareButton } from "../ShareButton";
import { PrintButton } from "./PrintButton";
import { isTabActive } from "./TabBar";
import { container } from "../ui";

/** Desktop (≥1024px) top bar: logo, sections, search pill, share & print. */
export function TopNav() {
  const pathname = usePathname();
  const items = tabs.filter((t) => t.enabled && t.icon !== "search");

  return (
    <header
      style={{ viewTransitionName: "site-nav" }}
      className="sticky top-0 z-40 hidden h-[var(--header-h)] border-b border-line bg-white/95 backdrop-blur-md lg:block print:hidden"
    >
      <div className={`${container} flex h-full items-center justify-between gap-6`}>
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1">
          {items.map((tab) => {
            const active = isTabActive(tab, pathname);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                  active ? "font-semibold text-ink" : "font-medium text-muted hover:bg-surface hover:text-ink"
                }`}
              >
                {tab.label}
                {active && <span className="absolute inset-x-4 -bottom-[17px] h-0.5 rounded-full bg-ink" aria-hidden />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            className="pressable flex h-12 w-[260px] items-center gap-3 rounded-full border border-line-strong pl-5 pr-2 text-[14px] text-muted shadow-[0_1px_2px_rgb(0_0_0/0.08),0_4px_12px_rgb(0_0_0/0.05)] hover:shadow-float"
          >
            <span className="flex-1">Search the guide</span>
            <span className="grid size-8 place-items-center rounded-full bg-brand-dark text-white">
              <Search className="size-4" strokeWidth={2.5} />
            </span>
          </Link>
          <ShareButton variant="ghost" />
          <PrintButton />
        </div>
      </div>
    </header>
  );
}
