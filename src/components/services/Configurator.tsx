"use client";

import { useCallback, useId, useState, useSyncExternalStore } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { commerce } from "@/config/commerce";
import { cart, useBookingSource, useCart } from "@/lib/commerce/cart";
import { modeCopy, paymentModeFor, platformName, type CatalogItem } from "@/lib/commerce/checkout";
import { formatPrice } from "@/lib/commerce/types";
import { btn } from "../ui";
import { CheckoutSheet } from "./CheckoutSheet";

const noop = () => () => {};
const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

export function Configurator({
  item,
  catalog,
  needsDate,
  notePlaceholder,
}: {
  item: CatalogItem;
  catalog: CatalogItem[];
  needsDate: boolean;
  notePlaceholder: string;
}) {
  const uid = useId();
  const [optionId, setOptionId] = useState(item.options[0].id);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  const minDate = useSyncExternalStore(noop, today, () => undefined);
  const source = useBookingSource();
  const inCart = useCart().filter((l) => l.slug === item.slug).length;

  const option = item.options.find((o) => o.id === optionId) ?? item.options[0];
  const total = option.priceCents == null ? null : option.priceCents * quantity;
  const mode = paymentModeFor(item, source);
  const live = commerce.livePayments;
  const priceLabel = !live ? commerce.comingSoonLabel : total == null ? "Quoted for you" : formatPrice(total, commerce.currency);

  const add = () => {
    cart.put({ slug: item.slug, optionId, quantity, date: date || undefined, note: note.trim() || undefined });
    setSheet(true);
  };

  const addLabel = !live ? commerce.comingSoonLabel : inCart ? "Update request" : "Add to request";

  return (
    <>
      <div className="rounded-2xl border border-line p-6 shadow-float">
        <div className="flex items-baseline justify-between gap-3">
          {live ? (
            <p className="text-[22px] font-semibold">{priceLabel}</p>
          ) : (
            <>
              <p className="text-[20px] font-semibold">Choose your option</p>
              <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-[12px] font-semibold text-brand-deep">
                {commerce.comingSoonLabel}
              </span>
            </>
          )}
        </div>
        {!live && (
          <p className="mt-3 rounded-xl bg-surface p-3.5 text-[14px] leading-snug text-muted">
            <span className="font-semibold text-ink">Want it for this stay?</span> Message us in the{" "}
            {platformName(source) === "Airbnb" ? "Airbnb app" : "messaging thread for your booking"} and we&rsquo;ll arrange it. Online requests open soon.
          </p>
        )}

        <fieldset className="mt-5">
          <legend className="sr-only">Choose an option</legend>
          <div className="overflow-hidden rounded-xl border border-line-strong">
            {item.options.map((o, i) => {
              const checked = o.id === optionId;
              return (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-start gap-3 p-4 transition-colors ${i ? "border-t border-line-strong" : ""} ${checked ? "bg-surface" : "hover:bg-surface/60"}`}
                >
                  <input
                    type="radio"
                    name={`${uid}-option`}
                    value={o.id}
                    checked={checked}
                    onChange={() => setOptionId(o.id)}
                    className="peer sr-only"
                  />
                  <span
                    className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 ${checked ? "border-ink bg-ink" : "border-line-strong"}`}
                    aria-hidden
                  >
                    {checked && <span className="size-2 rounded-full bg-white" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[15px] font-semibold">{o.label}</span>
                      {live && <span className="shrink-0 text-[14px]">{o.priceCents == null ? "Quote" : formatPrice(o.priceCents, commerce.currency)}</span>}
                    </span>
                    {o.description && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{o.description}</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {item.quantity === "each" && (
          <div className="mt-5 flex items-center justify-between">
            <span className="text-[15px] font-semibold">Quantity</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="grid size-8 place-items-center rounded-full border border-line-strong disabled:opacity-30"
                aria-label="Fewer"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-5 text-center text-[16px]" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="grid size-8 place-items-center rounded-full border border-line-strong"
                aria-label="More"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        )}

        {needsDate && (
          <label className="mt-5 block">
            <span className="text-[15px] font-semibold">Preferred date</span>
            <input
              type="date"
              value={date}
              min={minDate}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-line-strong bg-white px-3.5 text-[16px] outline-none focus:border-ink"
            />
          </label>
        )}

        <label className="mt-5 block">
          <span className="text-[15px] font-semibold">Notes</span>
          <span className="text-[14px] text-muted"> (optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder={notePlaceholder}
            className="mt-2 w-full resize-none rounded-xl border border-line-strong bg-white px-3.5 py-3 text-[16px] outline-none placeholder:text-faint focus:border-ink"
          />
        </label>

        <button type="button" onClick={add} disabled={!live} className={`${btn.primary} mt-5 hidden w-full lg:flex`}>
          {live && inCart ? <Check className="size-4" aria-hidden /> : null}
          {addLabel}
        </button>

        {live && (
          <p className="mt-4 text-[13px] leading-snug text-muted">
            <span className="font-semibold text-ink">{modeCopy[mode].title}.</span> {modeCopy[mode].body(platformName(source))}
          </p>
        )}
      </div>

      {/* Phones: reserve-style bottom bar */}
      <div className="h-24 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-[var(--tabbar-total)] z-40 border-t border-line bg-white px-6 py-3 lg:hidden print:hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold">{live ? priceLabel : option.label}</p>
            <p className="truncate text-[13px] text-muted">{live ? option.label : "Message us to arrange"}</p>
          </div>
          <button type="button" onClick={add} disabled={!live} className={`${btn.primary} shrink-0 py-3`}>
            {addLabel}
          </button>
        </div>
      </div>

      <CheckoutSheet open={sheet} onClose={closeSheet} catalog={catalog} />
    </>
  );
}
