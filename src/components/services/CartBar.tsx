"use client";

import { useState } from "react";
import { commerce } from "@/config/commerce";
import { useBookingSource, useCart } from "@/lib/commerce/cart";
import { priceLines, type CatalogItem } from "@/lib/commerce/checkout";
import { formatPrice } from "@/lib/commerce/types";
import { btn } from "../ui";
import { CheckoutSheet } from "./CheckoutSheet";

/** Floating "your request" bar (above the tab bar on phones, bottom-right card on desktop). */
export function CartBar({ catalog }: { catalog: CatalogItem[] }) {
  const lines = priceLines(useCart(), catalog, useBookingSource());
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false); // memoized by the React Compiler
  if (!lines.length) return null;

  const count = lines.length;
  const known = lines.reduce((sum, l) => sum + (l.totalCents ?? 0), 0);

  return (
    <>
      <div className="h-24 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-[var(--tabbar-total)] z-40 animate-sheet-up border-t border-line bg-white px-6 py-3 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:w-[380px] lg:rounded-2xl lg:border lg:shadow-float print:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[15px] font-semibold">
              {count} {count === 1 ? "extra" : "extras"}
              {commerce.livePayments && <> · {formatPrice(known, commerce.currency)}</>}
            </p>
            <p className="text-[13px] text-muted">{commerce.livePayments ? "Nothing is charged yet" : commerce.comingSoonLabel}</p>
          </div>
          <button type="button" onClick={() => setOpen(true)} className={`${btn.primary} py-3`}>
            Review request
          </button>
        </div>
      </div>
      <CheckoutSheet open={open} onClose={close} catalog={catalog} />
    </>
  );
}
