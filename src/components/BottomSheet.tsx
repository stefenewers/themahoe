"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Also center as a dialog on wide screens. */
  dialogOnDesktop?: boolean;
}

const noopSubscribe = () => () => {};

/** Mobile bottom sheet: backdrop tap, Esc, close button or drag-down dismisses. */
export function BottomSheet({ open, onClose, title, children, dialogOnDesktop = true }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; dy: number } | null>(null);
  const [dy, setDy] = useState(0);
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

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
    if (moved > 80) onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 print:hidden" role="presentation">
      <div className="animate-fade-in absolute inset-0 bg-black/45" onClick={onClose} aria-hidden />
      <div
        className={`absolute inset-x-0 bottom-0 flex justify-center ${dialogOnDesktop ? "md:inset-0 md:items-center md:p-6" : ""}`}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={`animate-sheet-up flex max-h-[85dvh] w-full max-w-[560px] flex-col rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl outline-none ${
            dialogOnDesktop ? "md:rounded-xl md:pb-0" : ""
          }`}
          style={{ transform: dy ? `translateY(${dy}px)` : undefined, transition: dy ? "none" : "transform .2s" }}
        >
          <div
            className="flex shrink-0 cursor-grab touch-none flex-col items-center pt-2.5 active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className="h-1.5 w-10 rounded-full bg-black/15" aria-hidden />
            <div className="flex w-full items-center justify-between px-5 pb-2 pt-3">
              <h2 className="text-[17px] font-bold">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                onPointerDown={(e) => e.stopPropagation()}
                className="-mr-2 grid size-9 place-items-center rounded-full text-mocha hover:bg-black/5"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
