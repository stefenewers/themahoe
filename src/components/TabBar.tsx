"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tabs } from "@/config/navigation";
import { tabIcons } from "./icons";

export function TabBar() {
  const pathname = usePathname();
  const items = tabs.filter((t) => t.enabled);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 bg-taupe pb-[env(safe-area-inset-bottom)] print:hidden"
    >
      <ul className="mx-auto flex h-[70px]" style={{ maxWidth: "100%" }}>
        {items.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : tab.match.some((m) => pathname.startsWith(m));
          const Icon = tabIcons[tab.icon];
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1.5 text-white transition-colors ${
                  active ? "bg-black/30" : "hover:bg-black/10"
                }`}
              >
                <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                <span className="text-[12px] font-bold uppercase leading-none tracking-[0.125rem]">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
