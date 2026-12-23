"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Grid3x3 } from "lucide-react";
import type { PropertyPhoto } from "@/data/property-photos";

/** Phones: full-bleed swipeable carousel with counter. Desktop: Airbnb-style 5-photo mosaic. */
export function HeroGallery({ photos }: { photos: PropertyPhoto[] }) {
  const [index, setIndex] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);

  const onScroll = () => {
    const el = railRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const mosaic = photos.slice(0, 5);

  return (
    <>
      {/* Mobile / tablet carousel */}
      <div className="relative lg:hidden">
        <div
          ref={railRef}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[4/3] max-h-[62vh] w-full snap-x snap-mandatory overflow-x-auto md:aspect-[16/9]"
          aria-label="Photos of The Mahoe"
          tabIndex={0}
        >
          {photos.map((p, i) => (
            <div key={p.src} className="relative h-full w-full shrink-0 snap-center">
              <Image src={p.src} alt={p.alt} fill sizes="100vw" priority={i === 0} className="object-cover" />
            </div>
          ))}
        </div>
        <span className="pointer-events-none absolute bottom-10 right-4 rounded-md bg-black/55 px-2.5 py-1 text-[12px] font-semibold text-white">
          {index + 1} / {photos.length}
        </span>
      </div>

      {/* Desktop mosaic */}
      <div className="relative hidden h-[460px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl lg:grid">
        {mosaic.map((p, i) => (
          <Link
            key={p.src}
            href="/photos"
            className={`group relative overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : ""}`}
            aria-label={i === 0 ? "Show all photos" : undefined}
            tabIndex={i === 0 ? 0 : -1}
          >
            <Image
              src={p.src}
              alt={p.alt}
              fill
              priority={i === 0}
              sizes={i === 0 ? "560px" : "280px"}
              className="object-cover transition duration-300 group-hover:brightness-90"
            />
          </Link>
        ))}
        <Link
          href="/photos"
          className="pressable absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-lg border border-ink bg-white px-4 py-2 text-[14px] font-semibold shadow-sm hover:bg-surface"
        >
          <Grid3x3 className="size-4" /> Show all photos
        </Link>
      </div>
    </>
  );
}
