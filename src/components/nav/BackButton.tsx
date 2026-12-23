"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

/**
 * How many guide pages deep the guest is in this tab's history (in memory, so it
 * resets on reload). Back only uses history when the previous entry is a guide page,
 * so it never sends the guest back out to Airbnb or their messages.
 */
let depth = 0;
let firstPath: string | null = null;
let popping = false;
let current: string | null = null;

/** Mount once in the layout: tracks in-guide navigation. */
export function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    // A Back that stays on this page (e.g. closing the photo viewer) is not a page change.
    const onPop = () => {
      if (window.location.pathname !== current) popping = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    current = pathname;
    if (firstPath === null) {
      firstPath = pathname;
      return;
    }
    depth = popping ? Math.max(0, depth - 1) : depth + 1;
    popping = false;
  }, [pathname]);
  return null;
}

/**
 * Back arrow: returns to wherever the guest came from in the guide (e.g. search
 * results), or to `href` when they opened this page directly from a link.
 */
export function BackButton({ href, className, label = "Back" }: { href: string; className: string; label?: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (depth === 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        router.back();
      }}
    >
      <ChevronLeft className="size-[18px]" strokeWidth={2.25} aria-hidden />
    </Link>
  );
}
