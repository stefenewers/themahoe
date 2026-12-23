"use client";

import { useSyncExternalStore } from "react";
import { defaultUnit, units, type Unit } from "@/config/property";

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => (listeners.add(cb), () => listeners.delete(cb));
const read = (): Unit => (document.documentElement.getAttribute("data-unit") === "1br" ? "1br" : "2br");

export function setUnit(unit: Unit) {
  try {
    localStorage.setItem("mahoe_unit", unit);
  } catch {}
  document.documentElement.setAttribute("data-unit", unit);
  listeners.forEach((l) => l());
}

export const useUnit = (): Unit => useSyncExternalStore(subscribe, read, () => defaultUnit);

/** Quiet footer switch, for guests who landed on the other listing's version. */
export function UnitSwitch() {
  const unit = useUnit();
  const other: Unit = unit === "1br" ? "2br" : "1br";
  return (
    <p className="text-[13px] text-muted">
      You&rsquo;re viewing the {units[unit].label.toLowerCase()} guide.{" "}
      <button type="button" onClick={() => setUnit(other)} className="font-semibold text-ink underline underline-offset-4">
        Booked the {units[other].label.toLowerCase()}?
      </button>
    </p>
  );
}
