/**
 * Commerce model for guest extras (Phase 2).
 *
 * Payment modes:
 *  - "airbnb-request": guest submits a request; the host sends a payment request
 *    through Airbnb (Resolution Center). Keeps Airbnb reservations on-platform.
 *  - "stripe": card / Apple Pay / Google Pay via Stripe Checkout (direct bookings).
 *  - "request-only": no charge collected online (e.g. approvals, free services).
 */
export type PaymentMode = "airbnb-request" | "stripe" | "request-only";

export type ServiceGroup = "arrival" | "during" | "thanks";

export interface ServiceOption {
  id: string;
  label: string;
  /** Price in minor units (cents). null = quoted by host. */
  priceCents: number | null;
  description?: string;
}

export interface Service {
  slug: string;
  title: string;
  tagline: string;
  description: string[];
  group: ServiceGroup;
  image: { src: string; width: number; height: number; alt: string };
  options: ServiceOption[];
  /** "each" lets guests pick a quantity; "once" is a single booking. */
  quantity: "each" | "once";
  /** Ask for a date/time preference. */
  needsDate: boolean;
  /** How this item is paid for Airbnb guests vs direct guests. */
  payment: { airbnb: PaymentMode; direct: PaymentMode };
  /** Lead time / policy notes shown before checkout. */
  notes: string[];
  /** Third-party partners (not sold by us), listed for convenience. */
  partners?: { name: string; what: string; links: { label: string; href: string }[] }[];
}

export interface CartLine {
  slug: string;
  optionId: string;
  quantity: number;
  date?: string;
  note?: string;
}

export const formatPrice = (cents: number | null, currency = "USD") =>
  cents == null
    ? "Quoted by host"
    : new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(
        cents / 100,
      );
