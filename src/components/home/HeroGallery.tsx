"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Grid3x3 } from "lucide-react";
import type { PropertyPhoto } from "@/data/property-photos";
import { PhotoViewer } from "../PhotoViewer";

/**
 * Phones/tablets: swipeable carousel (arrows from tablet size up) with a counter.
 * Desktop: Airbnb-style 5-photo mosaic. Any photo opens the full-screen viewer.
 */
export function HeroGallery({ photos }: { photos: PropertyPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const onScroll = () => {
    const el = railRef.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i: number) => {
    const el = railRef.current;
    if (el) el.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, i)) * el.clientWidth, behavior: "smooth" });
  };

  const mosaic = photos.slice(0, 5);
  const arrow =
    "pressable absolute top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-float transition-opacity disabled:opacity-0 md:grid";

  return (
    <>
      {/* Phone / tablet carousel */}
      <div className="group relative lg:hidden">
        <div
          ref={railRef}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[4/3] max-h-[62vh] w-full snap-x snap-mandatory overflow-x-auto md:aspect-[16/9]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Photos of The Mahoe"
        >
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setViewer(i)}
              className="relative h-full w-full shrink-0 snap-center"
              aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
            >
              <Image src={p.src} alt={p.alt} fill sizes="100vw" priority={i === 0} className="object-cover" />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`${arrow} left-4`} aria-label="Previous photo">
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === photos.length - 1}
          className={`${arrow} right-4`}
          aria-label="Next photo"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
        <Link
          href="/photos"
          className="pressable absolute bottom-10 left-4 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-ink shadow-sm"
        >
          <Grid3x3 className="size-3.5" aria-hidden /> All photos
        </Link>
        <span className="pointer-events-none absolute bottom-10 right-4 rounded-md bg-black/55 px-2.5 py-1 text-[12px] font-semibold text-white tabular-nums">
          {index + 1} / {photos.length}
        </span>
      </div>

      {/* Desktop mosaic */}
      <div className="relative hidden h-[460px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl lg:grid">
        {mosaic.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setViewer(i)}
            className={`group relative overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : ""}`}
            aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
          >
            <Image
              src={p.src}
              alt={p.alt}
              fill
              priority={i === 0}
              sizes={i === 0 ? "560px" : "280px"}
              className="object-cover transition duration-300 group-hover:brightness-90"
            />
          </button>
        ))}
        <Link
          href="/photos"
          className="pressable absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-lg border border-ink bg-white px-4 py-2 text-[14px] font-semibold shadow-sm hover:bg-surface"
        >
          <Grid3x3 className="size-4" aria-hidden /> Show all photos
        </Link>
      </div>

      <PhotoViewer photos={photos} start={viewer} onClose={() => setViewer(null)} />
    </>
  );
}
