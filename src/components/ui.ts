/** Shared class recipes for the design system. */

export const container = "mx-auto w-full max-w-[1120px] px-6 md:px-10 lg:px-10";

export const btn = {
  primary:
    "pressable inline-flex items-center justify-center gap-2 rounded-xl bg-brand-dark px-5 py-3.5 text-[15px] font-semibold text-white hover:bg-brand-press disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-muted",
  dark: "pressable inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-[15px] font-semibold text-on-ink hover:opacity-90",
  secondary:
    "pressable inline-flex items-center justify-center gap-2 rounded-xl border border-ink px-5 py-3 text-[15px] font-semibold text-ink hover:bg-surface",
  soft: "pressable inline-flex items-center justify-center gap-2 rounded-xl bg-surface px-4 py-2.5 text-[14px] font-semibold text-ink hover:bg-line",
  link: "font-semibold text-ink underline underline-offset-4 decoration-1 hover:text-brand-dark",
};

/** Round floating icon button (over photos / in headers). */
export const iconCircle =
  "pressable grid size-9 place-items-center rounded-full bg-card/95 text-ink shadow-[0_1px_4px_rgb(0_0_0/0.18)] backdrop-blur hover:bg-card";

/** Plain round icon button in a white header. */
export const iconGhost = "pressable grid size-10 place-items-center rounded-full text-ink hover:bg-surface";

export const chip = (active: boolean) =>
  `pressable inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-[14px] font-medium transition-colors ${
    active ? "border-ink bg-ink text-on-ink" : "border-line-strong bg-card text-ink hover:border-ink"
  }`;

export const card = "rounded-2xl border border-line bg-card";

export const sectionTitle = "text-[22px] font-semibold leading-tight tracking-[-0.01em]";
