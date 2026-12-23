"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Room } from "@/data/property-photos";
import { PhotoViewer } from "../PhotoViewer";

/** Airbnb-style photo tour: room thumbnails, then each room's photos; any photo opens the viewer. */
export function PhotoTour({
  rooms,
  idPrefix,
  guides = {},
}: {
  rooms: Room[];
  idPrefix: string;
  /** Room id → "how to use" link into the guide. */
  guides?: Record<string, { label: string; href: string }>;
}) {
  const all = rooms.flatMap((r) => r.photos);
  const [viewer, setViewer] = useState<number | null>(null);
  /** Index of each room's first photo in the flattened list (for the viewer). */
  const starts = rooms.map((_, i) => rooms.slice(0, i).reduce((n, r) => n + r.photos.length, 0));

  return (
    <>
      <nav aria-label="Rooms" className="-mx-6 mt-6 md:-mx-10 lg:mx-0">
        <ul className="no-scrollbar flex gap-4 overflow-x-auto px-6 pb-2 md:px-10 lg:grid lg:grid-cols-6 lg:px-0">
          {rooms.map((r) => (
            <li key={r.id} className="w-[34vw] max-w-[150px] shrink-0 lg:w-auto lg:max-w-none">
              <a href={`#${idPrefix}-${r.id}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
                  <Image src={r.photos[0].src} alt="" fill sizes="160px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <p className="mt-2 text-[14px] font-medium">{r.title}</p>
                <p className="text-[13px] text-muted">
                  {r.photos.length} {r.photos.length === 1 ? "photo" : "photos"}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {rooms.map((r, ri) => {
        const start = starts[ri];
        return (
          <section
            key={r.id}
            id={`${idPrefix}-${r.id}`}
            aria-labelledby={`${idPrefix}-h-${r.id}`}
            className="mt-12 scroll-mt-[calc(var(--header-h)+16px)] border-t border-line pt-10 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12"
          >
            <div className="mb-5 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:mb-0 lg:self-start">
              <h2 id={`${idPrefix}-h-${r.id}`} className="text-[22px] font-semibold">
                {r.title}
              </h2>
              {r.caption && <p className="mt-1 text-[15px] text-muted">{r.caption}</p>}
              {guides[r.id] && (
                <Link
                  href={guides[r.id].href}
                  className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold underline underline-offset-4"
                >
                  {guides[r.id].label} <ChevronRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
            <div className="columns-1 gap-2 sm:columns-2">
              {r.photos.map((p, i) => (
                <button
                  key={`${p.src}-${i}`}
                  type="button"
                  onClick={() => setViewer(start + i)}
                  className="mb-2 block w-full break-inside-avoid overflow-hidden rounded-xl bg-surface"
                  aria-label={`Open photo: ${p.alt}`}
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    width={p.width}
                    height={p.height}
                    sizes="(min-width: 1120px) 380px, (min-width: 640px) 50vw, 100vw"
                    className="w-full transition duration-300 hover:brightness-95"
                    loading={start + i < 2 ? "eager" : "lazy"}
                  />
                </button>
              ))}
            </div>
          </section>
        );
      })}

      <PhotoViewer photos={all} start={viewer} onClose={() => setViewer(null)} />
    </>
  );
}
