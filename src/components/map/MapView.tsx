"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type * as Leaflet from "leaflet";
import { ArrowRight, House, MapPin as PinIcon, Navigation, X } from "lucide-react";
import { subcategoryIcons } from "../icons";

export interface MapPin {
  id: number;
  title: string;
  lat: number;
  lng: number;
  pinType: string;
  sub: string;
  subTitle: string;
  tags: string[];
  photo: string | null;
  excerpt: string;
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
 * Default: OpenStreetMap raster tiles (free, no API key; softened via CSS to a Positron-like look).
 * Override with NEXT_PUBLIC_MAP_TILE_URL / NEXT_PUBLIC_MAP_TILE_ATTRIBUTION, e.g. a keyed
 * CARTO Positron, Stadia or MapTiler URL, if traffic grows.
 */
const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTR =
  process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const SOFTEN_TILES = !process.env.NEXT_PUBLIC_MAP_TILE_URL;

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
  const pinParam = Number(searchParams.get("pin")) || null;

  const visible = useMemo(() => {
    const source = typeof document !== "undefined" ? document.documentElement.dataset.source : undefined;
    return pins.filter(
      (p) =>
        !(source && p.hideFor.includes(source)) &&
        (!filter || (filter.kind === "sub" ? p.sub === filter.value : p.tags.includes(filter.value))),
    );
  }, [pins, filter]);

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      const lf = (mod as unknown as { default?: typeof Leaflet }).default ?? (mod as unknown as typeof Leaflet);
      if (cancelled || !el.current || map.current) return;
      L.current = lf;
      const m = lf.map(el.current, { zoomControl: false, attributionControl: true }).setView([home.lat, home.lng], 14);
      lf.control.zoom({ position: "topright" }).addTo(m);
      lf.tileLayer(TILE_URL, {
        attribution: TILE_ATTR,
        maxZoom: 19,
        className: SOFTEN_TILES ? "mahoe-soft-tiles" : undefined,
      }).addTo(m);
      lf.marker([home.lat, home.lng], {
        icon: lf.icon({ iconUrl: "/images/pins/home.svg", iconSize: [38, 52], iconAnchor: [19, 52] }),
        title: home.name,
        alt: home.name,
        zIndexOffset: 1000,
      })
        .on("click", () => setSelected({ kind: "home" }))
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

  // Render visible markers; fit bounds when the filter changes.
  useEffect(() => {
    const lf = L.current;
    if (!ready || !lf || !layer.current || !map.current) return;
    layer.current.clearLayers();
    for (const p of visible) {
      lf.marker([p.lat, p.lng], {
        icon: lf.icon({ iconUrl: `/images/pins/${p.pinType}.svg`, iconSize: [32, 44], iconAnchor: [16, 44] }),
        title: p.title,
        alt: p.title,
        riseOnHover: true,
      })
        .on("click", (e) => {
          lf.DomEvent.stopPropagation(e);
          setSelected({ kind: "pin", pin: p });
        })
        .addTo(layer.current);
    }
    if (!pinParam || filter) {
      const pts: [number, number][] = [[home.lat, home.lng], ...visible.map((p) => [p.lat, p.lng] as [number, number])];
      map.current.fitBounds(lf.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 });
    }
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

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold shadow-sm transition-colors ${
      active ? "border-mocha bg-mocha text-white" : "border-black/10 bg-white text-ink hover:bg-page"
    }`;

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={el} className="absolute inset-0 bg-[#e8e6e3]" role="application" aria-label="Map of The Mahoe and local area" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-2.5 pr-14">
        <div className="pointer-events-auto flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="toolbar" aria-label="Filter places">
          <button type="button" className={chip(!filter)} onClick={() => choose(null)} aria-pressed={!filter}>
            All places
          </button>
          {filters.map((f) => {
            const active = filter?.kind === f.kind && filter.value === f.value;
            return (
              <button key={`${f.kind}:${f.value}`} type="button" className={chip(active)} onClick={() => choose(active ? null : f)} aria-pressed={active}>
                {f.kind === "tag" ? `# ${f.label}` : f.label}
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="absolute inset-x-0 bottom-0 z-[600] p-3 md:left-auto md:w-[400px]">
          <div className="animate-sheet-up overflow-hidden rounded-xl bg-white shadow-2xl">
            {selected.kind === "home" ? (
              <div className="flex items-start gap-3 p-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-mocha text-white">
                  <House className="size-6" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold">{home.name}</p>
                  <p className="text-[14px] text-muted">{home.address}</p>
                  <a
                    href={home.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-mocha px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-white"
                  >
                    <Navigation className="size-4" /> Get directions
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

function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-black/5 text-ink" aria-label="Close">
      <X className="size-4" />
    </button>
  );
}

function PinCard({ pin, onClose }: { pin: MapPin; onClose: () => void }) {
  const Icon = subcategoryIcons[pin.sub] ?? PinIcon;
  return (
    <div className="flex gap-3 p-3">
      <div className="relative size-[88px] shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-taupe to-mocha">
        {pin.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- small thumbnail inside a Leaflet overlay
          <img src={pin.photo} alt="" className="size-full object-cover" loading="lazy" />
        ) : (
          <Icon className="absolute inset-0 m-auto size-9 text-white/85" strokeWidth={1.25} aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold uppercase tracking-wide text-mocha">{pin.subTitle}</p>
            <p className="text-[16px] font-bold leading-snug">{pin.title}</p>
          </div>
          <CloseBtn onClick={onClose} />
        </div>
        {pin.excerpt && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted">{pin.excerpt}</p>}
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Link href={pin.href} className="inline-flex items-center gap-1.5 rounded-full border border-mocha px-3 py-1.5 text-[12px] font-bold uppercase tracking-wide text-mocha">
            View details <ArrowRight className="size-3.5" />
          </Link>
          <a
            href={pin.directions}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-mocha px-3 py-1.5 text-[12px] font-bold uppercase tracking-wide text-white"
          >
            <Navigation className="size-3.5" /> Directions
          </a>
        </div>
      </div>
    </div>
  );
}
