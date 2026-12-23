"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type * as Leaflet from "leaflet";
import { House, LocateFixed, MapPin as PinIcon, Navigation, X } from "lucide-react";
import { useBookingSource } from "@/lib/commerce/cart";
import { subcategoryIcons } from "../icons";
import { btn, chip } from "../ui";

export interface MapPin {
  id: number;
  title: string;
  lat: number;
  lng: number;
  sub: string;
  subTitle: string;
  tags: string[];
  photo: string | null;
  distance: string | null;
  href: string;
  directions: string;
  hideFor: string[];
}

export interface MapFilter {
  kind: "sub" | "tag";
  value: string;
  label: string;
}

interface Home {
  name: string;
  address: string;
  lat: number;
  lng: number;
  directions: string;
}

type Selected = { kind: "pin"; pin: MapPin } | { kind: "home" } | null;

/**
 * Default: OpenStreetMap raster tiles (free, no API key; softened via CSS).
 * Override with NEXT_PUBLIC_MAP_TILE_URL / NEXT_PUBLIC_MAP_TILE_ATTRIBUTION, e.g. a keyed
 * CARTO Positron, Stadia or MapTiler URL, if traffic grows.
 */
const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTR =
  process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const SOFTEN_TILES = !process.env.NEXT_PUBLIC_MAP_TILE_URL;

/** lucide "house", inlined for the Leaflet home marker. */
const HOUSE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

/** Leaflet: a null iconSize lets CSS size (and centre) the marker. */
const AUTO_SIZE = null as unknown as Leaflet.PointExpression;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function MapView({ pins, filters, home }: { pins: MapPin[]; filters: MapFilter[]; home: Home }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<MapFilter | null>(null);
  const [selected, setSelected] = useState<Selected>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const source = useBookingSource();
  const pinParam = Number(searchParams.get("pin")) || null;
  const selectedId = selected?.kind === "pin" ? selected.pin.id : null;

  const visible = useMemo(
    () =>
      pins.filter(
        (p) =>
          !(source && p.hideFor.includes(source)) &&
          (!filter || (filter.kind === "sub" ? p.sub === filter.value : p.tags.includes(filter.value))),
      ),
    [pins, filter, source],
  );

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      const lf = (mod as unknown as { default?: typeof Leaflet }).default ?? (mod as unknown as typeof Leaflet);
      if (cancelled || !el.current || map.current) return;
      L.current = lf;
      const m = lf.map(el.current, { zoomControl: false, attributionControl: true }).setView([home.lat, home.lng], 14);
      // Phones pinch to zoom; buttons only where there's a pointer and room.
      if (window.matchMedia("(min-width: 768px)").matches) lf.control.zoom({ position: "bottomright" }).addTo(m);
      lf.tileLayer(TILE_URL, {
        attribution: TILE_ATTR,
        maxZoom: 19,
        className: SOFTEN_TILES ? "mahoe-soft-tiles" : undefined,
      }).addTo(m);
      lf.marker([home.lat, home.lng], {
        icon: lf.divIcon({
          className: "mahoe-marker",
          html: `<span class="mm-home" aria-hidden="true">${HOUSE_SVG}</span>`,
          iconSize: AUTO_SIZE,
        }),
        title: home.name,
        alt: home.name,
        keyboard: true,
        zIndexOffset: 1000,
      })
        .on("click", (e) => {
          lf.DomEvent.stopPropagation(e);
          setSelected({ kind: "home" });
        })
        .addTo(m);
      layer.current = lf.layerGroup().addTo(m);
      m.on("click", () => setSelected(null));
      map.current = m;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, [home]);

  // Markers: small dots; the selected one becomes a dark pill with its name.
  useEffect(() => {
    const lf = L.current;
    if (!ready || !lf || !layer.current) return;
    layer.current.clearLayers();
    for (const p of visible) {
      const active = p.id === selectedId;
      lf.marker([p.lat, p.lng], {
        icon: lf.divIcon({
          className: "mahoe-marker",
          html: active ? `<span class="mm-pill">${esc(p.title)}</span>` : `<span class="mm-dot"></span>`,
          iconSize: AUTO_SIZE,
        }),
        title: p.title,
        alt: p.title,
        keyboard: true,
        zIndexOffset: active ? 900 : 0,
        riseOnHover: true,
      })
        .on("click", (e) => {
          lf.DomEvent.stopPropagation(e);
          setSelected({ kind: "pin", pin: p });
        })
        .addTo(layer.current);
    }
  }, [ready, visible, selectedId]);

  // Fit to the visible places when the filter changes (unless deep-linked to one pin).
  useEffect(() => {
    const lf = L.current;
    if (!ready || !lf || !map.current) return;
    if (pinParam && !filter) return;
    const pts: [number, number][] = [[home.lat, home.lng], ...visible.map((p) => [p.lat, p.lng] as [number, number])];
    map.current.fitBounds(lf.latLngBounds(pts), { padding: [48, 48], maxZoom: 16 });
  }, [ready, visible, filter, home, pinParam]);

  // Deep link: /map?pin={topicId}
  useEffect(() => {
    if (!ready || !pinParam || !map.current) return;
    const p = pins.find((x) => x.id === pinParam);
    if (!p) return;
    map.current.setView([p.lat, p.lng], 16);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync selection from the URL once the map exists
    setSelected({ kind: "pin", pin: p });
  }, [ready, pinParam, pins]);

  const choose = useCallback(
    (f: MapFilter | null) => {
      setFilter(f);
      setSelected(null);
      if (pinParam) router.replace("/map", { scroll: false });
    },
    [pinParam, router],
  );

  const recenter = () => {
    map.current?.setView([home.lat, home.lng], 15);
    setSelected({ kind: "home" });
  };

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={el} className="absolute inset-0 bg-[#eef0f1]" role="application" aria-label="Map of The Mahoe and the local area" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] pt-[calc(env(safe-area-inset-top)+12px)]">
        <div
          className="no-scrollbar pointer-events-auto flex gap-2 overflow-x-auto px-4 pb-2 lg:px-6"
          role="toolbar"
          aria-label="Filter places"
        >
          <button type="button" className={`${chip(!filter)} shadow-soft`} onClick={() => choose(null)} aria-pressed={!filter}>
            All places
          </button>
          {filters.map((f) => {
            const active = filter?.kind === f.kind && filter.value === f.value;
            const Icon = f.kind === "sub" ? subcategoryIcons[f.value] : undefined;
            return (
              <button
                key={`${f.kind}:${f.value}`}
                type="button"
                className={`${chip(active)} shadow-soft`}
                onClick={() => choose(active ? null : f)}
                aria-pressed={active}
              >
                {Icon && <Icon className="size-4" strokeWidth={1.75} aria-hidden />}
                {f.label}
              </button>
            );
          })}
        </div>
        <p className="px-4 text-[13px] font-medium text-ink/70 lg:px-6" aria-live="polite">
          <span className="rounded-full bg-white/90 px-2.5 py-1 shadow-soft">
            {visible.length} {visible.length === 1 ? "place" : "places"}
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={recenter}
        className="pressable absolute bottom-[40px] right-[10px] z-[500] md:bottom-[104px] grid size-[34px] place-items-center rounded-full bg-white text-ink shadow-float"
        aria-label={`Show ${home.name}`}
      >
        <LocateFixed className="size-[18px]" aria-hidden />
      </button>

      {selected && (
        <div className="absolute inset-x-0 bottom-0 z-[1100] p-3 md:bottom-4 md:left-4 md:right-auto md:w-[380px] md:p-0">
          <div className="relative animate-sheet-up overflow-hidden rounded-2xl bg-white shadow-float">
            {selected.kind === "home" ? (
              <div className="flex items-start gap-4 p-4">
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                  <House className="size-6" strokeWidth={1.6} aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-semibold">{home.name}</p>
                  <p className="text-[14px] text-muted">{home.address}</p>
                  <a href={home.directions} target="_blank" rel="noopener noreferrer" className={`${btn.primary} mt-3 py-2.5 text-[14px]`}>
                    <Navigation className="size-4" aria-hidden /> Get directions
                  </a>
                </div>
                <CloseBtn onClick={() => setSelected(null)} />
              </div>
            ) : (
              <PinCard pin={selected.pin} onClose={() => setSelected(null)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CloseBtn({ onClick, overlay = false }: { onClick: () => void; overlay?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`grid size-8 shrink-0 place-items-center rounded-full ${overlay ? "bg-white/95 shadow-soft" : "bg-surface"} text-ink`}
      aria-label="Close"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}

function PinCard({ pin, onClose }: { pin: MapPin; onClose: () => void }) {
  const Icon = subcategoryIcons[pin.sub] ?? PinIcon;
  return (
    <div>
      <Link href={pin.href} className="relative block aspect-[2/1] bg-gradient-to-br from-brand-soft via-brand-tint to-[#dccfc6]">
        {pin.photo ? (
          <Image src={pin.photo} alt="" fill sizes="380px" className="object-cover" />
        ) : (
          <Icon className="absolute inset-0 m-auto size-10 text-brand/70" strokeWidth={1.25} aria-hidden />
        )}
      </Link>
      <div className="absolute right-3 top-3">
        <CloseBtn onClick={onClose} overlay />
      </div>
      <div className="p-4">
        <Link href={pin.href} className="block">
          <p className="text-[16px] font-semibold leading-snug hover:underline">{pin.title}</p>
          <p className="mt-0.5 text-[14px] text-muted">
            {pin.subTitle}
            {pin.distance && <> · {pin.distance}</>}
          </p>
        </Link>
        <div className="mt-3 flex gap-2">
          <Link href={pin.href} className={`${btn.secondary} flex-1 py-2.5 text-[14px]`}>
            Details
          </Link>
          <a href={pin.directions} target="_blank" rel="noopener noreferrer" className={`${btn.primary} flex-1 py-2.5 text-[14px]`}>
            <Navigation className="size-4" aria-hidden /> Directions
          </a>
        </div>
      </div>
    </div>
  );
}
