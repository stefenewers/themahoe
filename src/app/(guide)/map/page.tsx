import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { MapView, type MapFilter, type MapPin } from "@/components/map/MapView";
import { directionsUrl, property } from "@/config/property";
import { getGuidebook, getTopicIndex } from "@/lib/guidebook";
import { resolveText } from "@/lib/tokens";

export const metadata: Metadata = { title: "Map" };

function excerpt(text: string, max = 150) {
  const lines = resolveText(text)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^(location|distance from the apartment|address)\b/i.test(l) && l !== "---");
  const body = lines.slice(lines[0]?.length < 60 ? 1 : 0).join(" ");
  return body.length > max ? `${body.slice(0, max).replace(/\s+\S*$/, "")}…` : body;
}

export default function MapPage() {
  const { map } = getGuidebook();
  const index = getTopicIndex();

  const pins: MapPin[] = map.markers.flatMap((m) => {
    const ref = index.get(m.topicId);
    if (!ref) return [];
    return [
      {
        id: m.topicId,
        title: ref.topic.title,
        lat: m.lat,
        lng: m.lng,
        pinType: m.pinType,
        sub: ref.sub.slug,
        subTitle: ref.sub.title,
        tags: ref.topic.tags,
        photo: ref.topic.photo?.src ?? null,
        excerpt: excerpt(ref.topic.text),
        href: ref.href,
        directions: directionsUrl({ lat: m.lat, lng: m.lng, placeId: ref.topic.place?.placeId }),
        hideFor: ref.category.hiddenForSources,
      },
    ];
  });

  const localArea = getGuidebook().categories.find((c) => c.icon === "pin");
  const filters: MapFilter[] = [
    ...(localArea?.subcategories ?? [])
      .filter((s) => pins.some((p) => p.sub === s.slug))
      .map((s) => ({ kind: "sub" as const, value: s.slug, label: s.title })),
    ...["Bar", "Food", "Casino", "Grocery", "Car Rentals"]
      .filter((t) => pins.some((p) => p.tags.includes(t)))
      .map((t) => ({ kind: "tag" as const, value: t, label: t })),
  ];

  return (
    <div className="flex h-[calc(100dvh-var(--tabbar-total))] flex-col">
      <AppHeader />
      <Suspense fallback={<div className="flex-1 animate-pulse bg-[#e8e6e3]" />}>
        <MapView
          pins={pins}
          filters={filters}
          home={{
            name: property.name,
            address: `${property.address.line1}, ${property.address.line2}`,
            lat: map.home.lat,
            lng: map.home.lng,
            directions: directionsUrl(property.location),
          }}
        />
      </Suspense>
    </div>
  );
}
