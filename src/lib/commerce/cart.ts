"use client";

import { useSyncExternalStore } from "react";
import type { CartLine } from "./types";

/**
 * Guest extras cart: a tiny external store persisted to localStorage, read with
 * useSyncExternalStore so server HTML (empty cart) and client state never fight.
 */
const KEY = "mahoe_cart_v1";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as CartLine[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const sameLine = (a: CartLine, b: Pick<CartLine, "slug" | "optionId">) => a.slug === b.slug && a.optionId === b.optionId;

export const cart = {
  /** Adds a line, or replaces the existing line for the same service option. */
  put(line: CartLine) {
    const lines = read();
    const i = lines.findIndex((l) => sameLine(l, line));
    write(i === -1 ? [...lines, line] : lines.map((l, j) => (j === i ? line : l)));
  },
  remove(slug: string, optionId: string) {
    write(read().filter((l) => !sameLine(l, { slug, optionId })));
  },
  setQuantity(slug: string, optionId: string, quantity: number) {
    if (quantity < 1) return cart.remove(slug, optionId);
    write(read().map((l) => (sameLine(l, { slug, optionId }) ? { ...l, quantity } : l)));
  },
  clear() {
    write(EMPTY);
  },
};

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/* ---------- booking source (set by the inline head script in app/layout) ---------- */

const noop = () => () => {};

/** "airbnb" | "booking" | … from ?source=, remembered across visits; null for direct guests. */
export function useBookingSource(): string | null {
  return useSyncExternalStore(
    noop,
    () => document.documentElement.getAttribute("data-source"),
    () => null,
  );
}
