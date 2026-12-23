/**
 * Import the Touch Stay export into a sanitized, typed guidebook.
 *
 *   npm run import:touchstay
 *
 * Reads   ./audit-bundle/touchstay-content-normalized.json   (git-ignored: contains secrets)
 * Writes  ./src/data/guidebook.json                           (committed: NO secrets)
 * Copies  photos, inline images and map pins into ./public/images/
 *
 * What it does:
 *  - uses `html_clean`, strips leftover paste artifacts (spans, ChatGPT <div> wrappers, styles)
 *  - replaces the Wi-Fi password and network names with {{WIFI_PASSWORD}} / {{WIFI_SSID}}
 *  - replaces hard-coded check-in / check-out times with {{checkin_time}} / {{checkout_time}}
 *  - rewrites every internal Touch Stay link to a themahoe.com route
 *  - removes chatbot references and Touch Stay add-to-home-screen videos
 *  - turns YouTube how-to links into privacy-enhanced lazy embeds
 *  - fails loudly if any secret, Touch Stay URL or unresolved internal link survives
 */
import fs from "node:fs";
import path from "node:path";
import type { Category, CategoryIcon, Guidebook, MapMarker, Photo, Place, Topic } from "../src/data/types";

const ROOT = path.resolve(__dirname, "..");
const BUNDLE = path.join(ROOT, "audit-bundle");
const SRC_JSON = path.join(BUNDLE, "touchstay-content-normalized.json");
const OUT_JSON = path.join(ROOT, "src/data/guidebook.json");
const PUBLIC_IMAGES = path.join(ROOT, "public/images");

// ---------------------------------------------------------------- raw types
interface RawTopic {
  id: number;
  title: string;
  dynamic_content_type: string;
  photo_local: string | null;
  photo_unavailable?: boolean;
  tripadvisor_link: string | null;
  html_clean: string;
  map?: {
    pin_type: string;
    google_place_name: string | null;
    place_id: string | null;
    location: { lat: number; lng: number } | null;
    marker_location: { lat: number; lng: number } | null;
  };
}
interface RawSub { id: number; title: string; topics: RawTopic[] }
interface RawCat { id: number; title: string; icon: string; subcategories: RawSub[] }
interface RawMarker { topic_id: number; subcategory_id: number; title: string; marker_type: string; location: { lat: number; lng: number } }
interface RawGuide {
  categories: RawCat[];
  map: { home: { name: string; location: { lat: number; lng: number } }; markers: RawMarker[] };
}
interface ManifestEntry { local_file: string; dimensions: string }

if (!fs.existsSync(SRC_JSON)) {
  console.error(`Missing ${path.relative(ROOT, SRC_JSON)}. Unzip the Touch Stay audit bundle into ./audit-bundle/ first.`);
  process.exit(1);
}

const raw: RawGuide = JSON.parse(fs.readFileSync(SRC_JSON, "utf8"));
const manifest: ManifestEntry[] = JSON.parse(
  fs.readFileSync(path.join(BUNDLE, "assets/touchstay/manifest.json"), "utf8"),
);
const dims = new Map(
  manifest
    .filter((m) => m.local_file && m.dimensions)
    .map((m) => {
      const [w, h] = m.dimensions.split("x").map(Number);
      return [m.local_file, { width: w, height: h }] as const;
    }),
);

const errors: string[] = [];
const warn = (msg: string) => console.warn(`  ! ${msg}`);

// ---------------------------------------------------------------- helpers
export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueSlug(base: string, used: Set<string>): string {
  let slug = base || "item";
  let n = 2;
  while (used.has(slug)) slug = `${base}-${n++}`;
  used.add(slug);
  return slug;
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018",
  rdquo: "\u201d", ldquo: "\u201c", mdash: "\u2014", ndash: "\u2013", bull: "\u2022", hellip: "\u2026",
  deg: "\u00b0", eacute: "\u00e9", trade: "\u2122", copy: "\u00a9", reg: "\u00ae", middot: "\u00b7",
  times: "\u00d7", frac12: "\u00bd", pound: "\u00a3", euro: "\u20ac", rarr: "\u2192", larr: "\u2190",
};
function decodeEntities(s: string): string {
  return s.replace(/&(#x?[0-9a-f]+|[a-z0-9]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<div class="yt-lite"[^>]*><\/div>/g, "")
      .replace(/<(br|hr)\s*\/?>/gi, "\n")
      .replace(/<\/(p|h[1-6]|li|ul|ol|div)>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function copyAsset(srcRel: string, destRel: string) {
  const src = path.join(BUNDLE, srcRel);
  const dest = path.join(PUBLIC_IMAGES, destRel);
  if (!fs.existsSync(src)) {
    warn(`asset not found: ${srcRel}`);
    return false;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  return true;
}

// ---------------------------------------------------------------- id → route maps
const ICONS: Record<string, CategoryIcon> = {
  "icon-Hand": "hand", "icon-File": "file", "icon-Numbers": "numbers", "icon-Key": "key",
  "icon-House": "house", "icon-Wifi": "wifi", "icon-Book-Open": "book-open", "icon-Phone": "phone",
  "icon-Pin-1": "pin", "icon-Suitcase": "suitcase", "icon-Star": "star",
};

const catSlugs = new Set<string>();
const catSlugById = new Map<number, string>();
const subRoute = new Map<number, string>(); // subcategory id → /info/cat/sub
const topicRoute = new Map<number, string>(); // topic id → /info/cat/sub#topic-id
const catRoute = new Map<number, string>(); // category id → /info/cat (or its only sub)

for (const cat of raw.categories) {
  const cslug = uniqueSlug(slugify(cat.title), catSlugs);
  catSlugById.set(cat.id, cslug);
  const subSlugs = new Set<string>();
  for (const sub of cat.subcategories) {
    const sslug = uniqueSlug(slugify(sub.title), subSlugs);
    const route = `/info/${cslug}/${sslug}`;
    subRoute.set(sub.id, route);
    for (const t of sub.topics) topicRoute.set(t.id, `${route}#topic-${t.id}`);
  }
  catRoute.set(cat.id, cat.subcategories.length === 1 ? subRoute.get(cat.subcategories[0].id)! : `/info/${cslug}`);
}

// ---------------------------------------------------------------- secrets
/** Detect the Wi-Fi password from known patterns (never hard-code it here). */
function detectWifiPasswords(): Set<string> {
  const found = new Set<string>();
  const patterns = [
    /Password for all networks:<\/strong><br\s*\/?>\s*<strong>([^<]+)<\/strong>/gi,
    /<strong>Password:<\/strong>\s*([^<\s][^<]*?)\s*<\/p>/gi,
    /Wi-?Fi password(?: is)?:?\s*<strong>([^<]+)<\/strong>/gi,
  ];
  for (const cat of raw.categories)
    for (const sub of cat.subcategories)
      for (const t of sub.topics)
        for (const re of patterns) for (const m of t.html_clean.matchAll(re)) found.add(m[1].trim());
  if (process.env.MAHOE_WIFI_PASSWORD) found.add(process.env.MAHOE_WIFI_PASSWORD);
  return found;
}
const WIFI_PASSWORDS = detectWifiPasswords();
if (WIFI_PASSWORDS.size === 0) warn("no Wi-Fi password detected in source (fine if it was already removed)");

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function tokenizeWifi(html: string): string {
  let out = html;
  for (const pw of WIFI_PASSWORDS) out = out.replace(new RegExp(escapeRe(pw), "g"), "{{WIFI_PASSWORD}}");
  // Network names: "The Mahoe 5G", "The Mahoe 2.4GHz", "The Mahoe EXT", "The Mahoe" (as an SSID only).
  out = out.replace(/(Network:<\/strong>\s*)The Mahoe\b/g, "$1{{WIFI_SSID}}");
  out = out.replace(/(["\u201c])The Mahoe(?=(?: 5G| 2\.4GHz| EXT)*["\u201d])/g, "$1{{WIFI_SSID}}");
  return out;
}

// ---------------------------------------------------------------- per-topic fixes
const ADD_TO_PHONE_HTML = `
<p>⚠️ <strong>Step 1 before anything else: send us the full names of all guests.</strong> Security cannot admit anyone whose name isn't on file. Reply in the Airbnb app with each guest's full name as it appears on their ID.</p>
<p>Add this guidebook to your home screen. <strong>This makes it:</strong></p>
<p>✅ faster<br>✅ easier to access<br>✅ just one tap away during your stay</p>
<p>Once it's on your home screen it opens like an app — nothing to download and no sign-in.</p>
<h2>For iPhone users (Safari)</h2>
<ol>
<li><p>Open <strong>themahoe.com</strong> in <strong>Safari</strong>. (If the link opened inside another app, tap the menu and choose <em>Open in Safari</em>.)</p></li>
<li><p>Tap the <strong>Share</strong> button (the square with an arrow pointing up).</p></li>
<li><p>Scroll down and tap <strong>Add to Home Screen</strong>.</p></li>
<li><p>Tap <strong>Add</strong>. The Mahoe icon will appear on your home screen.</p></li>
</ol>
<h2>For Android users (Chrome)</h2>
<ol>
<li><p>Open <strong>themahoe.com</strong> in <strong>Chrome</strong>.</p></li>
<li><p>Tap the <strong>⋮</strong> menu in the top-right corner.</p></li>
<li><p>Tap <strong>Add to Home screen</strong> (or <strong>Install app</strong>).</p></li>
<li><p>Tap <strong>Add</strong> to confirm.</p></li>
</ol>
<h2>Always get the latest version of the guidebook</h2>
<p>We update this guide regularly. It always loads the latest version — if you've had it open for a while, simply pull down to refresh or close and reopen it.</p>
<h2>Share your guide with your group</h2>
<p>You can send the link to this guidebook to everyone who&rsquo;s travelling with you. That way, everyone has access to all the information they&rsquo;ll need (which means less hassle for the trip organiser!). Use the <strong>Share</strong> button at the top of the page.</p>
`.trim();

const TOPIC_OVERRIDES: Record<number, (html: string) => string> = {
  // Add This Guide To Your Phone — replace Touch Stay's branded videos with native instructions.
  2891429: () => ADD_TO_PHONE_HTML,
  // Quick Stay Summary — the Touch Stay chat assistant does not exist on themahoe.com.
  2909438: (html) =>
    html
      .replace(
        /<p>For detailed instructions, please explore the full guide\.<br\s*\/?>You can also use the built-in <strong>chat assistant<\/strong>[^<]*<\/p>/,
        "<p>For detailed instructions, please explore the full guide.<br/>Tap <strong>Search</strong> in the menu below at any time to quickly find anything about the apartment, amenities, building policies, or the local area.</p>",
      )
      .replace(/<p>If you can[’']t find something quickly, ask the chatbot first\.<\/p>\s*/, "")
      .replace(
        /<p>If anything is unclear, the chatbot is available 24\/7 to assist\.<\/p>/,
        "<p>If anything is unclear, use <strong>Search</strong> or message us in the Airbnb app.</p>",
      )
      .replace(/<p>-{10,}<\/p>/g, "<hr/>"),
};

const EXTRA_TAGS: Record<string, string[]> = {
  "100 Hope Rd": ["Bar", "Food", "Casino"],
  "Broken Plate": ["Bar", "Food"],
};

function deriveTags(subTitle: string, t: RawTopic): string[] {
  const tags = new Set<string>(EXTRA_TAGS[t.title] ?? []);
  const pin = t.map?.pin_type ?? "";
  if (subTitle === "Bars & Nightlife") tags.add("Bar");
  if (["Restaurants", "Healthy Eats!"].includes(subTitle) || ["restaurants", "coffee_shop"].includes(pin)) tags.add("Food");
  if (subTitle === "Grocery Shopping" || pin === "grocery_shopping") tags.add("Grocery");
  if (pin === "casino" || /casino/i.test(t.title)) tags.add("Casino");
  if (subTitle === "Getting Around") tags.add("Car Rentals");
  if (t.dynamic_content_type === "weather") tags.add("Weather");
  return [...tags];
}

// ---------------------------------------------------------------- HTML transform
function transformHtml(t: RawTopic): string {
  let html = t.html_clean ?? "";
  if (TOPIC_OVERRIDES[t.id]) html = TOPIC_OVERRIDES[t.id](html);

  // Paste artifacts: ChatGPT <div> wrappers (Island Grill), <span>s, inline styles, empty paragraphs.
  html = html
    .replace(/<\/?div\b[^>]*>/gi, "")
    .replace(/<\/?span\b[^>]*>/gi, "")
    .replace(/\s(style|id|data-[\w-]+)="[^"]*"/gi, "")
    .replace(/<p>(\s|&nbsp;|\u00a0)*<\/p>/gi, "")
    .replace(/<iframe[^>]*><\/iframe>/gi, "");

  // Bare text lines between blocks were section sub-headings in Touch Stay.
  html = html
    .split("\n")
    .map((line) => {
      const l = line.trim();
      if (!decodeEntities(l).trim()) return "";
      return !l.startsWith("<") && l.length <= 80 ? `<h3>${l}</h3>` : line;
    })
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

  // Drop a leading heading that just repeats the topic title (the card already shows it).
  const squash = (s: string) => decodeEntities(s.replace(/<[^>]+>/g, "")).toLowerCase().replace(/[^a-z0-9]/g, "");
  const lead = html.match(/^<(h[1-3])>([\s\S]*?)<\/\1>\s*/);
  if (lead && squash(lead[2]) === squash(t.title)) html = html.slice(lead[0].length);

  // Field codes.
  html = html.replace(/\b0?4:00 ?PM\b/g, "{{checkin_time}}").replace(/\b11:00 ?AM\b/g, "{{checkout_time}}");

  // Secrets.
  html = tokenizeWifi(html);

  // Inline images → local copies.
  html = html.replace(/<img\b([^>]*?)src="([^"]+)"([^>]*)>/gi, (_m, pre: string, src: string, post: string) => {
    const idMatch = src.match(/photo\/(\d+)\/thumbnail/);
    if (!idMatch) {
      errors.push(`topic ${t.id}: unexpected image src ${src}`);
      return "";
    }
    const file = `inline-photo-${idMatch[1]}-thumb150.jpg`;
    copyAsset(`assets/touchstay/inline/${file}`, `inline/${file}`);
    const d = dims.get(`assets/touchstay/inline/${file}`);
    const alt = (pre + post).match(/alt="([^"]*)"/)?.[1] ?? "";
    const niceAlt = /\.(jpe?g|png)$|screenshot/i.test(alt) ? "" : alt;
    return `<img src="/images/inline/${file}" alt="${niceAlt}" class="inline-image--small" loading="lazy" decoding="async"${d ? ` width="${d.width}" height="${d.height}"` : ""}>`;
  });

  // Links.
  html = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_m, attrs: string, label: string) => {
    const href = decodeEntities(attrs.match(/href="([^"]*)"/)?.[1] ?? "");
    let target: string | null = null;

    const topicMatch = href.match(/^(\d+)#(\d+)$/);
    const subMatch = href.match(/^(\d+)$/);
    const catMatch = href.match(/^\?categoryId=(\d+)$/);
    if (topicMatch) target = topicRoute.get(Number(topicMatch[2])) ?? subRoute.get(Number(topicMatch[1])) ?? null;
    else if (subMatch) target = subRoute.get(Number(subMatch[1])) ?? null;
    else if (catMatch) target = catRoute.get(Number(catMatch[1])) ?? null;
    else if (href === "#map") target = "/map";

    if (topicMatch || subMatch || catMatch || href === "#map") {
      if (!target) {
        errors.push(`topic ${t.id}: unresolved internal link "${href}"`);
        return label;
      }
      return `<a href="${target}" data-internal="1">${label}</a>`;
    }

    if (/touchstay\.com/i.test(href)) {
      errors.push(`topic ${t.id}: link points to Touch Stay: ${href}`);
      return label;
    }
    if (/^mailto:|^tel:/i.test(href)) return `<a href="${href}">${label}</a>`;
    if (!href && /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(label.trim())) return `<a href="mailto:${label.trim()}">${label}</a>`;
    if (!href) return label;
    if (!/^https?:\/\//i.test(href)) {
      errors.push(`topic ${t.id}: unknown link "${href}"`);
      return label;
    }

    const yt = href.match(/youtube\.com\/watch\?v=([\w-]{11})|youtu\.be\/([\w-]{11})/);
    const niceLabel = yt && /click link/i.test(label) ? "Watch on YouTube" : label;
    const a = `<a href="${href.replace(/&/g, "&amp;")}" target="_blank" rel="noopener noreferrer">${niceLabel}</a>`;
    return yt ? `${a}<!--yt:${yt[1] ?? yt[2]}-->` : a;
  });

  // YouTube how-to links get a lazy, privacy-enhanced player after their paragraph.
  html = html.replace(/<p>((?:(?!<\/p>)[\s\S])*?)<!--yt:([\w-]{11})-->((?:(?!<\/p>)[\s\S])*?)<\/p>/g,
    (_m, a: string, id: string, b: string) => `<p>${a}${b}</p>\n<div class="yt-lite" data-yt="${id}"></div>`);

  return html.trim();
}

// ---------------------------------------------------------------- build
fs.rmSync(path.join(PUBLIC_IMAGES, "topics"), { recursive: true, force: true });
fs.rmSync(path.join(PUBLIC_IMAGES, "inline"), { recursive: true, force: true });

// Keep attribution for photos added by scripts/fetch-place-photos.ts.
const previous = new Map<number, Photo>();
if (fs.existsSync(OUT_JSON)) {
  const prevGuide: Guidebook = JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
  for (const c of prevGuide.categories)
    for (const s of c.subcategories) for (const t of s.topics) if (t.photo) previous.set(t.id, t.photo);
}

let photoCount = 0;
let missingPhotos = 0;
const placesDir = path.join(PUBLIC_IMAGES, "places");

const categories: Category[] = raw.categories.map((cat) => {
  const cslug = catSlugById.get(cat.id)!;
  const icon = ICONS[cat.icon];
  if (!icon) errors.push(`category ${cat.id}: unknown icon ${cat.icon}`);

  return {
    id: cat.id,
    slug: cslug,
    title: cat.title,
    icon,
    hiddenForSources: cat.title === "Book Again" ? ["airbnb"] : [],
    subcategories: cat.subcategories.map((sub) => {
      const sslug = subRoute.get(sub.id)!.split("/").pop()!;
      const topicSlugs = new Set<string>();
      return {
        id: sub.id,
        slug: sslug,
        title: sub.title,
        topics: sub.topics.map((t): Topic => {
          const html = transformHtml(t);

          let photo: Photo | null = null;
          const tslug = uniqueSlug(slugify(t.title), topicSlugs);
          if (t.photo_local && !t.photo_unavailable) {
            const file = `${t.id}-${tslug}.jpg`;
            if (copyAsset(t.photo_local, `topics/${file}`)) {
              const d = dims.get(t.photo_local) ?? { width: 960, height: 640 };
              photo = { src: `/images/topics/${file}`, ...d, alt: t.title };
              photoCount++;
            }
          } else {
            // Photos fetched by scripts/fetch-place-photos.ts survive re-imports.
            const fetched = fs.existsSync(placesDir) && fs.readdirSync(placesDir).find((f) => f.startsWith(`${t.id}-`));
            if (fetched) {
              const m = fetched.match(/-(\d+)x(\d+)\.\w+$/);
              const prev = previous.get(t.id);
              photo = {
                src: `/images/places/${fetched}`,
                width: m ? +m[1] : 960,
                height: m ? +m[2] : 640,
                alt: t.title,
                credit: prev?.src === `/images/places/${fetched}` ? prev.credit : "Photo: Google",
              };
              photoCount++;
            } else if (t.photo_unavailable) missingPhotos++;
          }

          let place: Place | null = null;
          const loc = t.map?.marker_location ?? t.map?.location;
          if (t.map && loc) {
            place = {
              name: t.map.google_place_name ?? t.title,
              placeId: t.map.place_id,
              lat: loc.lat,
              lng: loc.lng,
              pinType: t.map.pin_type,
              tripadvisor: t.tripadvisor_link,
            };
          }

          return {
            id: t.id,
            slug: tslug,
            title: t.title,
            html,
            text: htmlToText(html),
            photo,
            place,
            tags: deriveTags(sub.title, t),
            dynamic: t.dynamic_content_type === "weather" ? "weather" : null,
          };
        }),
      };
    }),
  };
});

// Map
const markers: MapMarker[] = raw.map.markers.map((m) => ({
  topicId: m.topic_id,
  subcategoryId: m.subcategory_id,
  title: m.title,
  pinType: m.marker_type,
  lat: m.location.lat,
  lng: m.location.lng,
}));
const pinTypes = [...new Set(markers.map((m) => m.pinType))].sort();
fs.rmSync(path.join(PUBLIC_IMAGES, "pins"), { recursive: true, force: true });
for (const p of pinTypes) copyAsset(`assets/touchstay/pins/${p}.svg`, `pins/${p}.svg`);
// Home pin recoloured to the brand taupe.
const homePin = fs
  .readFileSync(path.join(BUNDLE, "assets/touchstay/pins/home_pin_str.svg"), "utf8")
  .replace(/#1e9adf/gi, "#8e766c");
fs.writeFileSync(path.join(PUBLIC_IMAGES, "pins/home.svg"), homePin);

// Covers (highest-resolution copies of the Touch Stay cover photos).
copyAsset("assets/touchstay/cover-home-desktop_photo.jpg", "cover/cover-desktop.jpg");
copyAsset("assets/touchstay/cover-home-mobile_photo.jpg", "cover/cover-mobile.jpg");

const guidebook: Guidebook = {
  generatedAt: new Date().toISOString(),
  categories,
  map: {
    home: { name: raw.map.home.name, lat: raw.map.home.location.lat, lng: raw.map.home.location.lng },
    markers,
    pinTypes,
  },
};

// ---------------------------------------------------------------- verification
const out = JSON.stringify(guidebook, null, 1);
for (const pw of WIFI_PASSWORDS) if (out.includes(pw)) errors.push("Wi-Fi password still present in output");
if (/touchstay/i.test(out)) errors.push("output still references Touch Stay");
if (/chat ?bot|chat assistant/i.test(out)) errors.push("output still references the chatbot");
for (const m of out.matchAll(/href=\\"(\/[^"\\#]*)/g)) {
  const route = m[1];
  const ok = route === "/map" || [...subRoute.values()].includes(route) || [...catRoute.values()].includes(route);
  if (!ok) errors.push(`dangling internal route ${route}`);
}
for (const m of out.matchAll(/href=\\"\/[^"\\]*#topic-(\d+)/g))
  if (!topicRoute.has(Number(m[1]))) errors.push(`link to unknown topic ${m[1]}`);

if (errors.length) {
  console.error(`\nImport failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(OUT_JSON, out + "\n");

const topicCount = categories.reduce((n, c) => n + c.subcategories.reduce((k, s) => k + s.topics.length, 0), 0);
console.log(
  `Imported ${categories.length} categories, ${categories.reduce((n, c) => n + c.subcategories.length, 0)} subcategories, ${topicCount} topics, ${markers.length} map markers.`,
);
console.log(`Photos: ${photoCount} available, ${missingPhotos} place photos missing (run npm run fetch:place-photos to fill them).`);
console.log(`Wi-Fi secrets tokenized: ${WIFI_PASSWORDS.size} password value(s).`);
console.log(`Wrote ${path.relative(ROOT, OUT_JSON)}`);
