"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PropertyPhoto } from "@/data/property-photos";

const noop = () => () => {};

/**
 * Full-screen photo viewer: swipe on phones, arrow buttons and ←/→ keys elsewhere,
 * Esc or ✕ to close. `start` = index to open at, or null when closed.
 */
export function PhotoViewer({ photos, start, onClose }: { photos: PropertyPhoto[]; start: number | null; onClose: () => void }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!mounted || start === null) return null;
  return createPortal(<Viewer photos={photos} start={start} onClose={onClose} />, document.body);
}

function Viewer({ photos, start, onClose }: { photos: PropertyPhoto[]; start: number; onClose: () => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(start);
  const closeNow = useRef(onClose);
  useLayoutEffect(() => {
    closeNow.current = onClose;
  });

  // Phones' Back closes the viewer instead of leaving the page: the viewer gets its own
  // history entry (same URL), and closing it any other way steps back over that entry.
  useEffect(() => {
    if (!window.history.state?.mahoeViewer) window.history.pushState({ ...window.history.state, mahoeViewer: true }, "");
    const onPop = () => closeNow.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const close = useCallback(() => {
    if (window.history.state?.mahoeViewer) window.history.back();
    else closeNow.current();
  }, []);

  const go = useCallback(
    (i: number) => {
      const el = rail.current;
      if (!el) return;
      const next = Math.max(0, Math.min(photos.length - 1, i));
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [photos.length],
  );

  // Open at the chosen photo without animating.
  useLayoutEffect(() => {
    const el = rail.current;
    if (el) el.scrollLeft = start * el.clientWidth;
  }, [start]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, index, close]);

  const onScroll = () => {
    const el = rail.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const arrow =
    "pressable absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-float transition-opacity hover:bg-white disabled:pointer-events-none disabled:opacity-0 md:grid";

  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[1200] flex animate-fade-in flex-col bg-black text-white">
      <div className="flex h-14 shrink-0 items-center justify-between px-3 pt-[env(safe-area-inset-top)] md:h-16 md:px-6">
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="pressable inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[15px] font-semibold hover:bg-white/10"
        >
          <X className="size-5" aria-hidden /> Close
        </button>
        <p className="text-[15px] font-semibold tabular-nums" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
        <span className="w-[88px]" aria-hidden />
      </div>

      <div className="relative min-h-0 flex-1">
        <div ref={rail} onScroll={onScroll} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain">
          {photos.map((p, i) => (
            <figure key={`${p.src}-${i}`} className="relative flex h-full w-full shrink-0 snap-center flex-col items-center justify-center px-0 md:px-24">
              <div className="relative h-full max-h-[calc(100%-56px)] w-full">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"}
                />
              </div>
              {p.alt && <figcaption className="mt-3 max-w-[640px] px-6 text-center text-[14px] text-white/80">{p.alt}</figcaption>}
            </figure>
          ))}
        </div>
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`${arrow} left-6`} aria-label="Previous photo">
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === photos.length - 1}
          className={`${arrow} right-6`}
          aria-label="Next photo"
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>
      <div className="h-[env(safe-area-inset-bottom)] shrink-0" />
    </div>
  );
}
