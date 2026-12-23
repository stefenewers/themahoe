"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { iconCircle, iconGhost } from "../ui";
import { ShareButton } from "../ShareButton";
import { PrintButton } from "./PrintButton";

interface Props {
  title?: string;
  backHref?: string;
  /** Show a Share button (string = share title). */
  share?: string | boolean;
  print?: boolean;
  /** Float over a hero photo: transparent with round buttons until scrolled. */
  overlay?: boolean;
}

const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};

/** Mobile/tablet page header (desktop uses TopNav). */
export function PageHeader({ title, backHref, share = false, print = false, overlay = false }: Props) {
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 220, () => false);
  const floating = overlay && !scrolled;
  const btnCls = floating ? iconCircle : iconGhost;

  return (
    <header
      className={`${overlay ? "fixed inset-x-0 top-0" : "sticky top-0"} z-30 flex h-[var(--header-h)] items-center gap-2 px-4 transition-[background-color,box-shadow] duration-200 lg:hidden print:hidden ${
        floating ? "bg-transparent" : "border-b border-line bg-white/95 backdrop-blur-md"
      }`}
    >
      {backHref && (
        <Link href={backHref} className={`${btnCls} shrink-0`} aria-label="Back">
          <ChevronLeft className="size-5" strokeWidth={2} />
        </Link>
      )}
      <div
        aria-hidden
        className={`min-w-0 flex-1 truncate text-center text-[16px] font-semibold transition-opacity duration-200 ${
          floating ? "opacity-0" : "opacity-100"
        } ${backHref ? "" : "pl-10"}`}
      >
        {title}
      </div>
      <div className={`flex shrink-0 items-center gap-2 ${!share && !print && backHref ? "w-10" : ""}`}>
        {share && <ShareButton variant={floating ? "circle" : "ghost"} title={typeof share === "string" ? share : title} />}
        {print && <PrintButton variant={floating ? "circle" : "ghost"} />}
      </div>
    </header>
  );
}
