"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";

/** Screen-only toolbar. With ?auto=1 the print dialog opens once images have loaded. */
export function PrintToolbar() {
  const router = useRouter();
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("auto")) return;
    const imgs = [...document.images].filter((i) => !i.complete);
    const go = () => setTimeout(() => window.print(), 250);
    if (!imgs.length) return void go();
    let left = imgs.length;
    const done = () => --left === 0 && go();
    imgs.forEach((i) => {
      i.addEventListener("load", done, { once: true });
      i.addEventListener("error", done, { once: true });
    });
    const fallback = setTimeout(go, 6000);
    return () => clearTimeout(fallback);
  }, []);

  return (
    <div className="sticky top-0 z-10 flex h-14 items-center justify-between bg-mocha px-2 text-white print:hidden">
      <button type="button" onClick={() => (history.length > 1 ? router.back() : router.push("/info"))} className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-white/10">
        <ArrowLeft className="size-5" /> Back
      </button>
      <span className="hidden text-[15px] font-bold sm:block">Print or save as PDF</span>
      <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-bold hover:bg-white/25">
        <Printer className="size-5" /> Print / PDF
      </button>
      <Link href="/info" className="sr-only">
        Back to guide
      </Link>
    </div>
  );
}
