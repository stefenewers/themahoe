"use client";

import { useState } from "react";
import { Check, Copy, Ellipsis, Mail, MessageCircle, Share2 } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { property } from "@/config/property";

function currentUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("source");
  url.searchParams.delete("key");
  return url.toString();
}

export function ShareButton({ className = "", title }: { className?: string; title?: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareTitle = title ? `${title} | ${property.name}` : property.meta.title;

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
      const ta = document.createElement("textarea");
      ta.value = currentUrl();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const itemCls = "flex w-full items-center gap-4 rounded-lg px-2 py-3.5 text-left text-[15px] font-medium hover:bg-black/[0.04]";

  return (
    <>
      <button type="button" onClick={onClick} className={className} aria-label="Share">
        <Share2 className="size-[22px]" strokeWidth={1.5} />
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Share this guide">
        {open && (
          <ul className="divide-y divide-black/5">
            <li>
              <button type="button" className={itemCls} onClick={copy}>
                {copied ? <Check className="size-5 text-mocha" /> : <Copy className="size-5 text-mocha" />}
                {copied ? "Link copied" : "Copy link"}
              </button>
            </li>
            <li>
              <a
                className={itemCls}
                href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(currentUrl())}`}
              >
                <Mail className="size-5 text-mocha" /> Email
              </a>
            </li>
            <li>
              <a className={itemCls} href={`sms:?&body=${encodeURIComponent(`${shareTitle} ${currentUrl()}`)}`}>
                <MessageCircle className="size-5 text-mocha" /> Message
              </a>
            </li>
            {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
              <li>
                <button type="button" className={itemCls} onClick={nativeShare}>
                  <Ellipsis className="size-5 text-mocha" /> More options
                </button>
              </li>
            )}
          </ul>
        )}
      </BottomSheet>
    </>
  );
}
