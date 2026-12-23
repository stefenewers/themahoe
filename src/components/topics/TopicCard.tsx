"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ExternalLink, MapPin, Navigation } from "lucide-react";
import type { Photo } from "@/data/types";
import { subcategoryIcons } from "../icons";
import { TopicBody } from "./TopicBody";
import { useTopicState } from "./TopicState";
import { WeatherWidget } from "./WeatherWidget";

export interface TopicCardData {
  id: number;
  title: string;
  html: string;
  photo: Photo | null;
  /** Show the warm taupe fallback banner when a place has no photo. */
  fallbackIcon: string | null;
  place: { mapHref: string; directionsHref: string; tripadvisor: string | null } | null;
  dynamic: "weather" | null;
}

export function TopicCard({ topic, priority = false }: { topic: TopicCardData; priority?: boolean }) {
  const { isOpen, toggle } = useTopicState();
  const open = isOpen(topic.id);
  const bodyId = `topic-body-${topic.id}`;
  const FallbackIcon = topic.fallbackIcon ? (subcategoryIcons[topic.fallbackIcon] ?? MapPin) : null;

  return (
    <article id={`topic-${topic.id}`} className="scroll-mt-[72px] overflow-hidden rounded-card bg-white shadow-card desk:scroll-mt-[80px]">
      {open && topic.photo && (
        <div className="relative aspect-[16/9] w-full bg-[#e9e5e2]">
          <Image
            src={topic.photo.src}
            alt={topic.photo.alt}
            fill
            sizes="(min-width: 1200px) 700px, (min-width: 768px) 750px, 100vw"
            className="object-cover"
            priority={priority}
          />
          {topic.photo.credit && (
            <span className="absolute bottom-1 right-1.5 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white/90">
              {topic.photo.credit}
            </span>
          )}
        </div>
      )}
      {open && !topic.photo && FallbackIcon && (
        <div className="flex aspect-[16/6] w-full items-center justify-center bg-gradient-to-br from-taupe to-mocha" aria-hidden>
          <FallbackIcon className="size-12 text-white/85" strokeWidth={1.25} />
        </div>
      )}

      <h2>
        <button
          type="button"
          onClick={() => toggle(topic.id)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left md:px-5"
        >
          <span className="border-b-2 border-ink/80 pb-0.5 text-[17px] font-bold leading-snug">{topic.title}</span>
          <ChevronDown
            className={`size-6 shrink-0 text-ink transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            strokeWidth={1.5}
            aria-hidden
          />
        </button>
      </h2>

      {open && (
        <div id={bodyId} className="px-4 pb-5 md:px-5">
          {topic.dynamic === "weather" && <WeatherWidget />}
          {topic.html && <TopicBody html={topic.html} />}
          {topic.place && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={topic.place.mapHref}
                className="inline-flex items-center gap-2 rounded-full border border-mocha px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-mocha hover:bg-mocha/5"
              >
                <MapPin className="size-4" /> Open on map
              </Link>
              <a
                href={topic.place.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-mocha px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-white hover:bg-mocha/90"
              >
                <Navigation className="size-4" /> Get directions
              </a>
              {topic.place.tripadvisor && (
                <a
                  href={topic.place.tripadvisor}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-ink/80 hover:bg-black/5"
                >
                  <ExternalLink className="size-4" /> TripAdvisor
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
