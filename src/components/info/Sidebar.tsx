"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { NavCategory } from "@/lib/guidebook";
import { CategoryGlyph } from "../icons";

/** Desktop (≥1200px) left pane: accordion of categories with nested subcategories. */
export function Sidebar({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const activeCat = pathname.split("/")[2] ?? categories[0]?.slug;
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([activeCat]));
  const [prevActive, setPrevActive] = useState(activeCat);
  if (prevActive !== activeCat) {
    // Keep the active category open when navigating.
    setPrevActive(activeCat);
    setExpanded((prev) => new Set(prev).add(activeCat));
  }

  // Bring the active subcategory into view inside the sidebar's own scroll area.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const scroller = list?.parentElement;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!scroller || !active) return;
    const a = active.getBoundingClientRect();
    const c = scroller.getBoundingClientRect();
    if (a.top < c.top || a.bottom > c.bottom) scroller.scrollTop += a.top - c.top - c.height / 3;
  }, [pathname]);

  const toggle = (slug: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <ul ref={listRef} className="flex flex-col gap-[15px] p-[15px]">
      {categories.map((c) => {
        const open = expanded.has(c.slug);
        return (
          <li key={c.id} className="rounded-card bg-white shadow-card" data-hide-for={c.hiddenForSources.join(" ") || undefined}>
            <button
              type="button"
              onClick={() => toggle(c.slug)}
              aria-expanded={open}
              className="flex w-full items-center gap-4 px-6 py-5 text-left"
            >
              <CategoryGlyph icon={c.icon} className="size-8 shrink-0 text-mocha" />
              <span className="h-10 w-px shrink-0 bg-black/10" aria-hidden />
              <span className="flex-1 text-[17px] font-bold">{c.title}</span>
              <ChevronDown className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={1.5} />
            </button>
            {open && (
              <ul className="pb-3">
                {c.subcategories.map((s) => {
                  const active = pathname === s.href || (pathname === "/info" && s.href === categories[0].subcategories[0].href);
                  return (
                    <li key={s.id}>
                      <Link
                        href={s.href}
                        aria-current={active ? "page" : undefined}
                        className={`mx-3 flex items-center justify-between rounded-md py-2.5 pl-[68px] pr-4 text-[15px] transition-colors ${
                          active ? "bg-mocha/10 font-bold text-mocha" : "text-mocha/90 hover:bg-black/[0.03]"
                        }`}
                      >
                        {s.title}
                        <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
