"use client";

import { BadgeCheck, CalendarCheck, ShieldCheck } from "lucide-react";
import { useBookingSource } from "@/lib/commerce/cart";
import { isDirectGuest, platformName } from "@/lib/commerce/checkout";

/** Trust strip: how requests and payments work for this guest. */
export function PaymentPromise() {
  const source = useBookingSource();
  const direct = isDirectGuest(source);
  const items = [
    {
      Icon: CalendarCheck,
      title: "Request first, pay after",
      body: "We confirm availability before anything is booked or charged.",
    },
    direct
      ? { Icon: ShieldCheck, title: "Secure checkout", body: "Card, Apple Pay or Google Pay through Stripe. We never see your card." }
      : {
          Icon: ShieldCheck,
          title: `Paid through ${platformName(source)}`,
          body: `Payment requests arrive in the ${platformName(source)} app, so extras stay with your reservation.`,
        },
    { Icon: BadgeCheck, title: "Handled locally", body: "By our own team, or by local partners we recommend in this guide." },
  ];
  return (
    <ul className="grid gap-5 rounded-2xl border border-line p-5 md:grid-cols-3 md:gap-6 md:p-6">
      {items.map(({ Icon, title, body }) => (
        <li key={title} className="flex gap-3.5">
          <Icon className="mt-0.5 size-6 shrink-0 text-brand-dark" strokeWidth={1.5} aria-hidden />
          <div>
            <p className="text-[15px] font-semibold">{title}</p>
            <p className="mt-0.5 text-[14px] leading-snug text-muted">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
