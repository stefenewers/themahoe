import Link from "next/link";
import { ExternalLink, Map as MapIcon, Navigation } from "lucide-react";
import { directionsUrl } from "@/config/property";
import type { Place } from "@/data/types";
import { btn } from "../ui";

/** Directions / map / reviews buttons for a place. */
export function PlaceActions({ topicId, place, stacked = false }: { topicId: number; place: Place; stacked?: boolean }) {
  const wide = stacked ? "w-full" : "";
  return (
    <div className={stacked ? "grid gap-2.5" : "flex flex-wrap gap-2.5"}>
      <a
        href={directionsUrl({ lat: place.lat, lng: place.lng, placeId: place.placeId })}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btn.primary} ${wide}`}
      >
        <Navigation className="size-[18px]" aria-hidden /> Get directions
      </a>
      <Link href={`/map?pin=${topicId}`} className={`${btn.secondary} ${wide}`}>
        <MapIcon className="size-[18px]" aria-hidden /> Open on map
      </Link>
      {place.tripadvisor && (
        <a href={place.tripadvisor} target="_blank" rel="noopener noreferrer" className={`${btn.soft} ${wide} ${stacked ? "py-3" : ""}`}>
          <ExternalLink className="size-4" aria-hidden /> Reviews on TripAdvisor
        </a>
      )}
    </div>
  );
}
