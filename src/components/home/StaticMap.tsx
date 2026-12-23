import { House } from "lucide-react";

/** Lightweight "Where you'll be" map: a few OpenStreetMap tiles + brand pin (no map library). */
export function StaticMap({ lat, lng, zoom = 15, className = "" }: { lat: number; lng: number; zoom?: number; className?: string }) {
  const n = 2 ** zoom;
  const xf = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yf = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const x0 = Math.floor(xf);
  const y0 = Math.floor(yf);
  // Pixel offset of the point inside its tile.
  const px = (xf - x0) * 256;
  const py = (yf - y0) * 256;

  const tiles: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let dx = -3; dx <= 3; dx++) for (let dy = -2; dy <= 2; dy++) tiles.push({ x: x0 + dx, y: y0 + dy, dx, dy });

  return (
    <div className={`relative overflow-hidden bg-[#eef0f1] ${className}`}>
      <div className="mahoe-soft-tiles absolute inset-0" aria-hidden>
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element -- raw map tiles
          <img
            key={`${t.x}-${t.y}`}
            src={`https://tile.openstreetmap.org/${zoom}/${t.x}/${t.y}.png`}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            className="absolute max-w-none select-none"
            style={{ left: `calc(50% + ${t.dx * 256 - px}px)`, top: `calc(50% + ${t.dy * 256 - py}px)` }}
          />
        ))}
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 -m-6 animate-ping rounded-full bg-brand/20 [animation-duration:2.4s]" aria-hidden />
        <span className="relative grid size-12 place-items-center rounded-full bg-ink text-white shadow-float ring-4 ring-white">
          <House className="size-5" strokeWidth={2} aria-hidden />
        </span>
      </div>
      <span className="absolute bottom-1 right-2 text-[10px] text-ink/60">© OpenStreetMap contributors</span>
    </div>
  );
}
