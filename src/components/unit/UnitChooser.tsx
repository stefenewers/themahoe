"use client";

import { ChevronRight } from "lucide-react";
import { property, units, type Unit } from "@/config/property";
import { setUnit } from "./UnitSwitch";

const choices: { unit: Unit; title: string; detail: string }[] = [
  { unit: "2br", title: "Two-bedroom", detail: units["2br"].facts.join(" · ") },
  { unit: "1br", title: "One-bedroom", detail: units["1br"].facts.join(" · ") },
];

/**
 * "Which booking are you staying in?" Shown over Home when this device hasn't picked a
 * version yet: plain www.themahoe.com, e.g. from the QR code at the front door. Guests who
 * open their listing's link (?stay= or /1br, /2br) never see it. Visibility is CSS-only
 * (`html[data-unit-unset]`, set before first paint), so there's no flash either way.
 */
export function UnitChooser() {
  return (
    <div
      className="unit-chooser fixed inset-0 z-[3000] flex-col overflow-y-auto bg-page px-5 pb-10 pt-[max(56px,env(safe-area-inset-top))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unit-chooser-h"
    >
      <div className="mx-auto my-auto w-full max-w-[440px]">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">Welcome to</p>
        <p className="mt-1 text-[32px] font-semibold leading-tight tracking-tight">{property.name}</p>
        <p className="mt-1 text-[15px] text-muted">Unit 501 · {property.building}, Kingston</p>
        <h1 id="unit-chooser-h" className="mt-10 text-[20px] font-semibold">
          Which did you book?
        </h1>
        <ul className="mt-4 space-y-3">
          {choices.map((c) => (
            <li key={c.unit}>
              <button
                type="button"
                onClick={() => {
                  setUnit(c.unit);
                  window.scrollTo({ top: 0 });
                }}
                className="pressable flex w-full items-center justify-between gap-4 rounded-2xl border border-line-strong bg-card px-5 py-5 text-left shadow-sm hover:border-ink"
              >
                <span>
                  <span className="block text-[18px] font-semibold">{c.title}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-muted">{c.detail}</span>
                </span>
                <ChevronRight className="size-5 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[13px] leading-relaxed text-muted">
          Not sure? Your Airbnb reservation shows which listing you booked. You can switch later at the bottom of any
          page.
        </p>
      </div>
    </div>
  );
}
