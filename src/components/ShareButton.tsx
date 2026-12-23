"use client";

import { useState } from "react";
import { Check, Ellipsis, Link2, Mail, MessageCircle, Share } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { property } from "@/config/property";
import { iconCircle, iconGhost } from "./ui";

function currentUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("source");
  url.searchParams.delete("key");
  return url.toString();
}

/** Share: native share sheet on phones; Copy link / Email / Message sheet elsewhere. */
export function ShareButton({ title, variant = "ghost" }: { title?: string; variant?: "ghost" | "circle" | "pill" }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareTitle = title ? `${title} · ${property.name}` : property.meta.title;

  const nativeShare = async () => {
    try {
      await navigator.share({ title: shareTitle, url: currentUrl() });
    } catch {
      /* cancelled */
    }
  };

  const onClick = () => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse && typeof navigator.share === "function") void nativeShare();
    else setOpen(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl());
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const trigger =
    variant === "pill" ? (
      <button type="button" onClick={onClick} className="pressable inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[14px] font-semibold underline underline-offset-4 hover:bg-surface">
        <Share className="size-4" strokeWidth={2} /> Share
      </button>
    ) : (
      <button type="button" onClick={onClick} className={variant === "circle" ? iconCircle : iconGhost} aria-label="Share" title="Share">
        <Share className="size-[18px]" strokeWidth={1.75} />
      </button>
    );

  const item = "pressable flex items-center gap-4 rounded-xl border border-line-strong px-4 py-4 text-left text-[15px] font-semibold hover:border-ink";

  return (
    <>
      {trigger}
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Share this guide">
        {open && (
          <>
            <div className="mb-5 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny preview */}
              <img src="/images/listing/king-suite-mountain-views.jpg" alt="" className="size-16 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{shareTitle}</p>
                <p className="truncate text-[13px] text-muted">{property.address.line1}, {property.neighbourhood}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className={item} onClick={copy}>
                {copied ? <Check className="size-5 text-success" /> : <Link2 className="size-5" />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <a className={item} href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(currentUrl())}`}>
                <Mail className="size-5" /> Email
              </a>
              <a className={item} href={`sms:?&body=${encodeURIComponent(`${shareTitle} ${currentUrl()}`)}`}>
                <MessageCircle className="size-5" /> Messages
              </a>
              {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
                <button type="button" className={item} onClick={nativeShare}>
                  <Ellipsis className="size-5" /> More options
                </button>
              )}
            </div>
          </>
        )}
      </BottomSheet>
    </>
  );
}
