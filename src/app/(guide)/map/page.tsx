import type { Metadata } from "next";
import { Suspense } from "react";
import { MapView, type MapFilter, type MapPin } from "@/components/map/MapView";
import { shortDistance } from "@/components/guide/Cards";
import { directionsUrl, property } from "@/config/property";
import { getGuidebook, getLocalArea, getTopicIndex, placeFacts } from "@/lib/guidebook";

const FIRST = [/restaurant/i, /grocery/i, /bars?\b/i, /beach/i, /healthy/i, /local fav/i];

export const metadata: Metadata = { title: "Map" };

export default function MapPage() {
  const { map } = getGuidebook();
  const index = getTopicIndex();

  const pins: MapPin[] = map.markers.flatMap((m) => {
    const ref = index.get(m.topicId);
    if (!ref) return [];
    const distance = placeFacts(ref.topic).distance;
    return [
      {
        id: m.topicId,
        title: ref.topic.title,
        lat: m.lat,
        lng: m.lng,
        sub: ref.sub.slug,
        subTitle: ref.sub.title,
        tags: ref.topic.tags,
        photo: ref.topic.photo?.src ?? null,
        distance: distance ? shortDistance(distance) : null,
        href: ref.href,
        directions: directionsUrl({ lat: m.lat, lng: m.lng, placeId: ref.topic.place?.placeId }),
        hideFor: ref.category.hiddenForSources,
      },
    ];
  });

  const filters: MapFilter[] = [
    ...(getLocalArea()?.subcategories ?? [])
      .filter((s) => pins.some((p) => p.sub === s.slug))
      // What guests look for first leads the chip row.
      .map((s, i) => ({ s, rank: FIRST.findIndex((re) => re.test(s.title)), i }))
      .sort((a, b) => (a.rank < 0 ? 99 : a.rank) - (b.rank < 0 ? 99 : b.rank) || a.i - b.i)
      .map(({ s }) => s)
      .map((s) => ({ kind: "sub" as const, value: s.slug, label: s.title })),
    ...["Bar", "Food", "Casino", "Grocery", "Car Rentals"]
      .filter((t) => pins.some((p) => p.tags.includes(t)))
      .map((t) => ({ kind: "tag" as const, value: t, label: t })),
  ];

  return (
    <div className="flex h-[calc(100dvh-var(--tabbar-total))] flex-col lg:h-[calc(100dvh-var(--header-h))]">
      <h1 className="sr-only">Map of {property.name} and the local area</h1>
      <Suspense fallback={<div className="flex-1 animate-pulse bg-[#eef0f1]" />}>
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
