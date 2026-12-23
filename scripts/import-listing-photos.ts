/**
 * Imports the listing photos (with the host's own captions, in listing order) from
 * both Airbnb listings into public/images/listing/ and src/data/listing-photos.json.
 *
 *   npm run import:listing-photos
 *
 * Photos shared by both listings are stored once (byte-identical files are deduplicated).
 * Re-run after changing photos or captions on Airbnb. Ids come from the captions, so
 * check src/data/property-photos.ts (covers, exclusions) still resolves afterwards:
 * the build fails loudly if an id it uses has disappeared.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { property } from "../src/config/property";

const OUT_DIR = join(process.cwd(), "public/images/listing");
const DATA_FILE = join(process.cwd(), "src/data/listing-photos.json");
const WIDTH = 1440;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const listings = { "2br": property.bookingLinks.twoBedroom, "1br": property.bookingLinks.oneBedroom } as const;
type Unit = keyof typeof listings;

interface ListingPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** Ordered (uri, caption) pairs from a listing page's embedded data. */
function extractPhotos(html: string): { uri: string; caption: string }[] {
  const order: string[] = [];
  const captions = new Map<string, string>();
  const re =
    /"uri":"(https:\/\/a0\.muscache\.com\/im\/pictures\/hosting\/Hosting-\d+\/original\/[^"]+)","caption":(null|\{"__typename":"MediaText","user":\{.*?"source":"((?:[^"\\]|\\.)*)"\}\})/g;
  for (const m of html.matchAll(re)) {
    if (!order.includes(m[1])) order.push(m[1]);
    if (m[3]) captions.set(m[1], JSON.parse(`"${m[3]}"`));
  }
  return order.map((uri) => ({ uri, caption: captions.get(uri) ?? "" }));
}

/** Pixel size from a JPEG's SOF marker (no image library needed). */
function jpegSize(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) throw new Error("bad JPEG marker");
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error("no JPEG size found");
}

const slugify = (caption: string) =>
  caption
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w && !["a", "an", "the", "with", "and", "your", "of", "in", "for", "by", "to"].includes(w))
    .slice(0, 4)
    .join("-") || "photo";

async function main() {
  const byHash = new Map<string, string>(); // md5 → id
  const photos: Record<string, ListingPhoto> = {};
  /** Per listing, in listing order: the photo id plus that listing's own caption. */
  const units = {} as Record<Unit, { id: string; caption: string }[]>;
  const usedIds = new Set<string>();

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  for (const unit of Object.keys(listings) as Unit[]) {
    const res = await fetch(listings[unit], { headers: { "User-Agent": UA, "Accept-Language": "en-US" } });
    if (!res.ok) throw new Error(`${unit}: listing page returned ${res.status}`);
    const items = extractPhotos(await res.text());
    if (items.length < 10) throw new Error(`${unit}: only ${items.length} photos found; Airbnb's page format may have changed`);
    units[unit] = [];

    for (const { uri, caption } of items) {
      const img = Buffer.from(await (await fetch(`${uri}?im_w=${WIDTH}`, { headers: { "User-Agent": UA } })).arrayBuffer());
      const hash = createHash("md5").update(img).digest("hex");
      let id = byHash.get(hash);
      if (!id) {
        const base = caption ? slugify(caption) : "photo";
        id = base;
        for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
        usedIds.add(id);
        byHash.set(hash, id);
        await writeFile(join(OUT_DIR, `${id}.jpg`), img);
        photos[id] = { src: `/images/listing/${id}.jpg`, ...jpegSize(img), alt: caption };
      }
      units[unit].push({ id, caption });
    }
    console.log(`${unit}: ${items.length} photos`);
  }

  await writeFile(DATA_FILE, `${JSON.stringify({ importedAt: new Date().toISOString(), photos, units }, null, 2)}\n`);
  console.log(`${Object.keys(photos).length} unique photos → ${(await readdir(OUT_DIR)).length} files in public/images/listing`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
