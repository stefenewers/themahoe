/**
 * Guest extras (Phase 2) switches.
 *
 * livePayments=false → extras are browsable, but prices read "Coming soon" and
 * requests can't be submitted yet (guests are asked to message us instead).
 *
 * Going live: set real prices in src/data/services.ts, create a Stripe account,
 * set STRIPE_SECRET_KEY, add the request/checkout route, then flip livePayments.
 */
export const commerce = {
  livePayments: false,
  currency: "USD",
  /** Shown instead of prices until livePayments is on. */
  comingSoonLabel: "Coming soon",
} as const;
