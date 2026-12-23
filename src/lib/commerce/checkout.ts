import { commerce } from "@/config/commerce";
import { formatPrice, type CartLine, type PaymentMode, type Service, type ServiceOption } from "./types";

/** What a guest sees for a price: "Coming soon" until payments are live. */
export const displayPrice = (cents: number | null) =>
  commerce.livePayments ? formatPrice(cents, commerce.currency) : commerce.comingSoonLabel;

/** The slice of a service the client needs for the cart and checkout. */
export interface CatalogItem {
  slug: string;
  title: string;
  image: { src: string; alt: string };
  options: ServiceOption[];
  quantity: Service["quantity"];
  payment: Service["payment"];
}

export const toCatalogItem = (s: Service): CatalogItem => ({
  slug: s.slug,
  title: s.title,
  image: { src: s.image.src, alt: s.image.alt },
  options: s.options,
  quantity: s.quantity,
  payment: s.payment,
});

/**
 * Who is a "direct" guest: only someone who arrived with ?source=direct (e.g. from a
 * direct-booking confirmation). Everyone else is treated as a platform guest, so
 * platform reservations are never offered an off-platform payment by accident.
 */
export const isDirectGuest = (source: string | null) => source === "direct";

export const paymentModeFor = (item: Pick<CatalogItem, "payment">, source: string | null): PaymentMode =>
  isDirectGuest(source) ? item.payment.direct : item.payment.airbnb;

export const platformName = (source: string | null) => (source && source !== "airbnb" && source !== "direct" ? "your booking site" : "Airbnb");

export interface PricedLine extends CartLine {
  item: CatalogItem;
  option: ServiceOption;
  mode: PaymentMode;
  /** null = quoted by the host. */
  totalCents: number | null;
}

export function priceLines(lines: CartLine[], catalog: CatalogItem[], source: string | null): PricedLine[] {
  return lines.flatMap((line) => {
    const item = catalog.find((c) => c.slug === line.slug);
    const option = item?.options.find((o) => o.id === line.optionId);
    if (!item || !option) return [];
    return [
      {
        ...line,
        item,
        option,
        mode: paymentModeFor(item, source),
        totalCents: option.priceCents == null ? null : option.priceCents * line.quantity,
      },
    ];
  });
}

export const modeCopy: Record<PaymentMode, { title: string; body: (platform: string) => string }> = {
  "airbnb-request": {
    title: "Paid through your booking",
    body: (p) =>
      `Once we confirm, you'll get a payment request in the ${p} app. You pay there, so everything stays with your reservation and its protections.`,
  },
  stripe: {
    title: "Secure card payment",
    body: () => "Pay by card, Apple Pay or Google Pay through Stripe. We never see or store your card details.",
  },
  "request-only": {
    title: "No payment now",
    body: () => "We'll check availability and confirm with you first. Any quote comes before anything is booked.",
  },
};

/** Lowest listed price, for "From $X" labels. */
export function fromPrice(options: ServiceOption[]): number | null {
  const prices = options.map((o) => o.priceCents).filter((p): p is number => p != null);
  return prices.length ? Math.min(...prices) : null;
}
