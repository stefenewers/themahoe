"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ value, label = "Copy", className = "" }: { value: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label}: ${done ? "copied" : "copy"}`}
      className={`pressable inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-1.5 text-[13px] font-semibold hover:border-ink ${className}`}
    >
      {done ? <Check className="size-3.5 text-success" strokeWidth={2.5} /> : <Copy className="size-3.5" strokeWidth={2} />}
      {done ? "Copied" : label}
    </button>
  );
}
