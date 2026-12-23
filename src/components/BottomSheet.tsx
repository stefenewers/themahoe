"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Sticky footer (e.g. primary action). */
  footer?: React.ReactNode;
  /** Wider dialog on desktop. */
  size?: "md" | "lg";
}

const noopSubscribe = () => () => {};

/**
 * Bottom sheet on phones, centered dialog from 768px.
 * Dismiss: backdrop tap, Esc, close button, or drag the handle down.
 */
export function BottomSheet({ open, onClose, title, children, footer, size = "md" }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; dy: number } | null>(null);
  const [dy, setDy] = useState(0);
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { startY: e.clientY, dy: 0 };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.startY);
    setDy(drag.current.dy);
  };
  const onPointerUp = () => {
    const moved = drag.current?.dy ?? 0;
    drag.current = null;
    setDy(0);
    if (moved > 90) onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] print:hidden" role="presentation">
      <div className="animate-fade-in absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <div
        className="absolute inset-x-0 bottom-0 flex justify-center md:inset-0 md:items-center md:p-6"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={`animate-sheet-up md:animate-pop-in flex max-h-[90dvh] w-full flex-col rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-sheet outline-none md:max-h-[85dvh] md:rounded-[24px] md:pb-0 ${
            size === "lg" ? "md:max-w-[680px]" : "md:max-w-[520px]"
          }`}
          style={{ transform: dy ? `translateY(${dy}px)` : undefined, transition: dy ? "none" : "transform .2s" }}
        >
          <div
            className="relative flex shrink-0 cursor-grab touch-none items-center justify-center border-b border-line px-14 pb-4 pt-5 active:cursor-grabbing md:cursor-default md:pt-4"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-line-strong md:hidden" aria-hidden />
            <button
              type="button"
              onClick={onClose}
              onPointerDown={(e) => e.stopPropagation()}
              className="pressable absolute left-4 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-surface md:top-[calc(50%)]"
              aria-label="Close"
            >
              <X className="size-[18px]" strokeWidth={2} />
            </button>
            <h2 className="truncate text-[16px] font-semibold">{title}</h2>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>
          {footer && <div className="shrink-0 border-t border-line px-6 py-4">{footer}</div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
