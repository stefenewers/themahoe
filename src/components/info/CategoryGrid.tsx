"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { NavCategory } from "@/lib/guidebook";
import { BottomSheet } from "../BottomSheet";
import { CategoryGlyph } from "../icons";

/**
 * Mobile/tablet Info view: 2-col (mobile) / 3-col (tablet) category tiles.
 * One-subcategory categories link straight to content; others open a bottom sheet.
 */
export function CategoryGrid({ categories, initialOpen }: { categories: NavCategory[]; initialOpen?: string }) {
  const router = useRouter();
  const [openSlug, setOpenSlug] = useState<string | null>(initialOpen ?? null);
  const open = categories.find((c) => c.slug === openSlug) ?? null;

  const close = useCallback(() => {
    setOpenSlug(null);
    if (initialOpen) router.replace("/info", { scroll: false });
  }, [initialOpen, router]);

  const tile =
    "flex aspect-[1/0.82] w-full flex-col items-center justify-center gap-3 rounded-card bg-white px-3 text-center shadow-card transition-transform active:scale-[0.98]";

  return (
    <>
      <ul className="mx-auto grid max-w-[750px] grid-cols-2 gap-3 p-3 md:grid-cols-3 md:gap-4 md:p-4">
        {categories.map((c) => (
          <li key={c.id} data-hide-for={c.hiddenForSources.join(" ") || undefined}>
            {c.subcategories.length === 1 ? (
              <Link href={c.href} className={tile}>
                <CategoryGlyph icon={c.icon} className="size-10 text-mocha" />
                <span className="text-[15px] font-bold leading-tight">{c.title}</span>
              </Link>
            ) : (
              <button type="button" className={tile} onClick={() => setOpenSlug(c.slug)} aria-haspopup="dialog">
                <CategoryGlyph icon={c.icon} className="size-10 text-mocha" />
                <span className="text-[15px] font-bold leading-tight">{c.title}</span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <BottomSheet open={!!open} onClose={close} title={open?.title}>
        {open && (
          <ul className="divide-y divide-black/[0.06]">
            {open.subcategories.map((s) => (
              <li key={s.id}>
                <Link
                  href={s.href}
                  className="flex items-center justify-between gap-3 py-4 text-[16px] font-semibold text-ink hover:text-mocha"
                >
                  {s.title}
                  <ArrowRight className="size-5 shrink-0 text-mocha" strokeWidth={1.5} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </BottomSheet>
    </>
  );
}
