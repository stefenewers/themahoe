"use client";

import Image from "next/image";
import { CalendarDays, CreditCard, Lock, MessageCircle, ShieldCheck, Trash2 } from "lucide-react";
import { BottomSheet } from "../BottomSheet";
import { btn } from "../ui";
import { commerce } from "@/config/commerce";
import { cart, useBookingSource, useCart } from "@/lib/commerce/cart";
import { displayPrice, modeCopy, platformName, priceLines, type CatalogItem, type PricedLine } from "@/lib/commerce/checkout";
import type { PaymentMode } from "@/lib/commerce/types";

const modeOrder: PaymentMode[] = ["airbnb-request", "stripe", "request-only"];
const modeIcon = { "airbnb-request": ShieldCheck, stripe: CreditCard, "request-only": MessageCircle } as const;


/** Review-your-request sheet: lines grouped by how they're paid, with a clear total. */
export function CheckoutSheet({ open, onClose, catalog }: { open: boolean; onClose: () => void; catalog: CatalogItem[] }) {
  const source = useBookingSource();
  const lines = priceLines(useCart(), catalog, source);
  const platform = platformName(source);
  const groups = modeOrder.map((mode) => ({ mode, lines: lines.filter((l) => l.mode === mode) })).filter((g) => g.lines.length);
  const known = lines.reduce((sum, l) => sum + (l.totalCents ?? 0), 0);
  const hasQuote = lines.some((l) => l.totalCents == null);

  const footer = (
    <div>
      {commerce.livePayments && (
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-[16px] font-semibold">Estimated total</span>
          <span className="text-[18px] font-semibold">
            {displayPrice(known)}
            {hasQuote && <span className="text-[14px] font-normal text-muted"> + quoted items</span>}
          </span>
        </div>
      )}
      <button type="button" className={`${btn.primary} w-full`} disabled={!commerce.livePayments || !lines.length}>
        <Lock className="size-4" aria-hidden />
        {commerce.livePayments ? "Send request" : "Requests coming soon"}
      </button>
      <p className="mt-2.5 text-center text-[13px] text-muted">
        {commerce.livePayments
          ? "You won't be charged until we confirm."
          : "Until online requests open, message us and we'll arrange any extra for you."}
      </p>
    </div>
  );

  return (
    <BottomSheet open={open} onClose={onClose} title="Your request" footer={lines.length ? footer : undefined} size="lg">
      {!lines.length ? (
        <p className="py-8 text-center text-[15px] text-muted">Nothing added yet. Browse the extras to get started.</p>
      ) : (
        <div className="space-y-7 pb-2">
          {groups.map(({ mode, lines: ls }) => {
            const Icon = modeIcon[mode];
            return (
              <section key={mode}>
                <div className="flex gap-3 rounded-2xl bg-surface p-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-brand-dark" strokeWidth={1.75} aria-hidden />
                  <div>
                    <p className="text-[15px] font-semibold">{modeCopy[mode].title}</p>
                    <p className="mt-0.5 text-[14px] leading-snug text-muted">{modeCopy[mode].body(platform)}</p>
                  </div>
                </div>
                <ul className="mt-2 divide-y divide-line">
                  {ls.map((l) => (
                    <Line key={`${l.slug}:${l.optionId}`} line={l} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
}

function Line({ line }: { line: PricedLine }) {
  return (
    <li className="flex gap-3 py-4">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface">
        <Image src={line.item.image.src} alt="" fill sizes="56px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-snug">{line.item.title}</p>
        <p className="text-[14px] text-muted">
          {line.option.label}
          {line.quantity > 1 && ` × ${line.quantity}`}
        </p>
        {line.date && (
          <p className="mt-0.5 inline-flex items-center gap-1 text-[13px] text-muted">
            <CalendarDays className="size-3.5" aria-hidden />
            {new Date(`${line.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end justify-between">
        <span className="text-[15px] font-semibold">{line.totalCents == null && commerce.livePayments ? "Quote" : displayPrice(line.totalCents)}</span>
        <button
          type="button"
          onClick={() => cart.remove(line.slug, line.optionId)}
          className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
          aria-label={`Remove ${line.item.title}`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
    </li>
  );
}
