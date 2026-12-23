"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Phones: the reserve-style bar at the bottom of a place page. It steps aside while the
 * page's own action buttons (`targetId`) are on screen, so the same button never shows twice.
 */
export function StickyActionBar({ targetId, children }: { targetId: string; children: ReactNode }) {
  const [targetVisible, setTargetVisible] = useState(false);
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setTargetVisible(e.isIntersecting), {
      rootMargin: "0px 0px -80px 0px",
    });
    io.observe(target);
    return () => io.disconnect();
  }, [targetId]);
  return (
    <div
      inert={targetVisible}
      className={`fixed inset-x-0 bottom-[var(--tabbar-total)] z-40 border-t border-line bg-card/95 px-6 py-3 backdrop-blur transition-[transform,opacity] duration-200 lg:hidden print:hidden ${
        targetVisible ? "pointer-events-none translate-y-full opacity-0" : ""
      }`}
    >
      {children}
    </div>
  );
}
