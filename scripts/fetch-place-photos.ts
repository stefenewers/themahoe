/**
 * Fetch fresh Google Places photos for local-area topics that have no photo
 * (Touch Stay's Google-hosted photo links expired: HTTP 403).
 *
 *   GOOGLE_PLACES_API_KEY=... npm run fetch:place-photos          # only missing photos
 *   GOOGLE_PLACES_API_KEY=... npm run fetch:place-photos -- --all  # refresh every place photo
 *
 * Uses the Places API (New). Writes  public/images/places/{topicId}-{w}x{h}.jpg
 * and updates src/data/guidebook.json in place (photo + Google attribution).
 * Commit both afterwards. Re-running `npm run import:touchstay` keeps these photos.
 */
import fs from "node:fs";
import path from "node:path";
import type { Guidebook } from "../src/data/types";

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "src/data/guidebook.json");
const OUT_DIR = path.join(ROOT, "public/images/places");
const MAX_WIDTH = 1200;

for (const f of [".env.local", ".env"]) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) process.loadEnvFile(p);
}

const KEY = process.env.GOOGLE_PLACES_API_KEY;
if (!KEY) {
  console.error("Set GOOGLE_PLACES_API_KEY (in .env.local or the environment). Enable “Places API (New)” for the key.");
  process.exit(1);
}

const refreshAll = process.argv.includes("--all");
const guide: Guidebook = JSON.parse(fs.readFileSync(DATA, "utf8"));
fs.mkdirSync(OUT_DIR, { recursive: true });

interface PlacePhoto {
  name: string;
  widthPx: number;
  heightPx: number;
  authorAttributions?: { displayName?: string }[];
}

async function main() {
  const targets = guide.categories
    .flatMap((c) => c.subcategories.flatMap((s) => s.topics))
    .filter((t) => t.place?.placeId && (refreshAll || !t.photo));

  console.log(`Fetching photos for ${targets.length} place(s)…`);
  let ok = 0;

  for (const t of targets) {
    try {
      const details = await fetch(`https://places.googleapis.com/v1/places/${t.place!.placeId}`, {
        headers: { "X-Goog-Api-Key": KEY!, "X-Goog-FieldMask": "photos" },
      });
      if (!details.ok) throw new Error(`details HTTP ${details.status}`);
      const { photos } = (await details.json()) as { photos?: PlacePhoto[] };
      const photo = photos?.[0];
      if (!photo) {
        console.log(`  – ${t.title}: no photos on Google`);
        continue;
      }

      const media = await fetch(
        `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=${MAX_WIDTH}&skipHttpRedirect=true&key=${KEY}`,
      );
      if (!media.ok) throw new Error(`media HTTP ${media.status}`);
      const { photoUri } = (await media.json()) as { photoUri: string };
      const img = await fetch(photoUri);
      if (!img.ok) throw new Error(`image HTTP ${img.status}`);

      const width = Math.min(MAX_WIDTH, photo.widthPx);
      const height = Math.round((photo.heightPx * width) / photo.widthPx);
      for (const old of fs.readdirSync(OUT_DIR)) if (old.startsWith(`${t.id}-`)) fs.rmSync(path.join(OUT_DIR, old));
      const file = `${t.id}-${width}x${height}.jpg`;
      fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(await img.arrayBuffer()));

      const author = photo.authorAttributions?.map((a) => a.displayName).filter(Boolean).join(", ");
      t.photo = {
        src: `/images/places/${file}`,
        width,
        height,
        alt: t.title,
        credit: author ? `Photo: ${author} / Google` : "Photo: Google",
      };
      ok++;
      console.log(`  ✓ ${t.title}`);
    } catch (e) {
      console.log(`  ✗ ${t.title}: ${(e as Error).message}`);
    }
  }

  fs.writeFileSync(DATA, JSON.stringify(guide, null, 1) + "\n");
  console.log(`Done: ${ok}/${targets.length} photos saved. Updated ${path.relative(ROOT, DATA)}.`);
}

main();
