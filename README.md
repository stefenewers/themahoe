# themahoe.com: The Mahoe guest guidebook

The in-house digital guidebook for **The Mahoe** (Unit 501, The Onyx, 22 Wellington Dr, Kingston 6, Jamaica). It replaces the Touch Stay guide.

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Leaflet. Every page is prerendered as static HTML at build time, so pages load fast on mobile networks. There is no database.

| Route | What it is |
|---|---|
| `/` | Cover: hero photo, name, address, **Get started** |
| `/info` | Category tiles (mobile/tablet) · two-pane sidebar + content (≥1200px) |
| `/info/[category]` | Category with several subcategories (opens the bottom sheet on mobile) |
| `/info/[category]/[sub]` | Topic cards. Deep links: `#topic-{id}` |
| `/map` | 100 local-area pins + home pin, filters. Deep links: `?pin={topicId}` |
| `/search` | Instant search over every topic. `?q=` is kept in the URL |
| `/print` | Whole guide formatted for Print / Save as PDF (the header printer icon opens it) |

Guests arriving with **`?source=airbnb`** don't see the **Book Again** section (Airbnb OTA rule). This is remembered on their device.

### One guide, two units

The site serves both listings. The unit decides the hero photos, the fact line, the photo tour, and which unit-specific topics appear.

| Link to send | Shows |
|---|---|
| `https://themahoe.com/2br` (or no parameter) | Two-bedroom guide (default) |
| `https://themahoe.com/1br` | One-bedroom guide (no second bedroom or second bathroom) |
| `?stay=1br` / `?stay=2br` | Same, on any page. Combine with `source`: `/?stay=1br&source=airbnb` |

The choice is remembered on the guest's device. The footer has a "Booked the other unit?" switch. Only `?source=direct` shows direct checkout copy.

---

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in MAHOE_WIFI_PASSWORD
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm run lint
```

## Environment variables

Set these in `.env.local` locally and in **Vercel → Project → Settings → Environment Variables** for Production and Preview. Pages are static, so **redeploy after changing a value**.

| Variable | Required | Purpose |
|---|---|---|
| `MAHOE_WIFI_PASSWORD` | yes | Wi-Fi password shown in *WiFi / Internet Details* and *Quick Stay Summary*. Never commit it. |
| `MAHOE_WIFI_SSID` | no | Network name prefix (default `The Mahoe`, which renders "The Mahoe 5G", "The Mahoe EXT", …) |
| `HIDE_WIFI_UNTIL_UNLOCKED` | no | `true` hides the password until a guest opens a link with `?key=…` (default `false`, visible like Touch Stay) |
| `MAHOE_GUEST_KEY` | with the above | The key for `https://themahoe.com/?key=…` links. Remembered on the guest's device. |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical URL (default `https://themahoe.com`) |
| `NEXT_PUBLIC_MAP_TILE_URL` / `_ATTRIBUTION` | no | Custom map tiles. The default is OpenStreetMap: free and needs no key. CARTO now requires an API key. |
| `GOOGLE_PLACES_API_KEY` | local only | Used by the photo refresh script below. Not needed on Vercel. |

## Deploying to Vercel (themahoe.com)

1. Push this repo to GitHub (`stefenewers/themahoe`).
2. In Vercel: **Add New → Project → import `themahoe`**. The framework is detected as Next.js; keep the default settings.
3. Add the environment variables above (at least `MAHOE_WIFI_PASSWORD`), then **Deploy**.
4. **Settings → Domains → add `themahoe.com`** (and `www.themahoe.com` redirecting to it). Add the DNS records Vercel shows at your domain registrar.
5. From then on, every push to `main` deploys to production, and every pull request gets a preview URL.
6. Update the guide link in Airbnb / Hospitable messages to `https://themahoe.com`, or `https://themahoe.com/?source=airbnb` for Airbnb guests.

## Editing content

All guide content is in **`src/data/guidebook.json`** (categories → subcategories → topics). Each topic has HTML in `html`. To change text, edit that field, commit and push. Keep `text` roughly in sync, because search uses it.

- **Check-in / check-out times, name, address, booking links:** `src/config/property.ts`. Content uses `{{checkin_time}}` and `{{checkout_time}}`, so changing them there updates every page.
- **Wi-Fi:** content contains `{{WIFI_SSID}}` and `{{WIFI_PASSWORD}}`. The real values come only from env vars.
- **Photos:** `public/images/listing/` (Airbnb listing photos), `public/images/topics/` (Touch Stay topic photos), `public/images/places/` (refreshed Google photos), `public/images/cover/`.
- **Which photo goes where:** `src/data/property-photos.ts` sets the room groups, the category covers and the photos hidden per unit. `src/data/services.ts` sets the Extras images.
- **Re-pull listing photos:** `npm run import:listing-photos` downloads both Airbnb listings' photos in listing order, with captions, into `public/images/listing/` and `src/data/listing-photos.json`. Run it after you change photos on Airbnb. The photo ids come from the captions, so if a caption changes, check that `property-photos.ts` and `services.ts` still build.
- **Tabs:** `src/config/navigation.ts`.
- **Home shortcuts:** `src/config/home.ts` sets the "In the apartment" tiles, which FAQ questions "Quick answers" shows (by their number in the FAQ topic), the photo tour's "how to use" links and the amenity links. Each one points at a guide topic by its exact title; the build fails if a title no longer exists.

### Re-importing from Touch Stay (one-time migration tool)

`npm run import:touchstay` regenerates `src/data/guidebook.json` and `public/images/` from `./audit-bundle/` (the unzipped Touch Stay export, git-ignored because it contains the Wi-Fi password). It cleans the content, tokenizes secrets and rewrites every internal link. If a secret, Touch Stay link or broken link survives, it fails.

⚠️ Re-importing **overwrites** manual edits to `guidebook.json`. Once you edit content here, treat the JSON as the source of truth.

### Refreshing the 45 missing place photos

45 *Local Area Guide* places had expired Google photo links. They currently show a taupe banner with an icon instead. To fill them:

```bash
# Google Cloud: enable "Places API (New)", create an API key, put it in .env.local
GOOGLE_PLACES_API_KEY=... npm run fetch:place-photos          # only places without a photo
GOOGLE_PLACES_API_KEY=... npm run fetch:place-photos -- --all  # refresh every place photo
```

This saves the images to `public/images/places/`, updates `guidebook.json` (including the Google photo attribution shown on each image) and leaves the rest alone. Commit and push the result.

## Project structure

```
scripts/                   import-touchstay.ts, fetch-place-photos.ts
src/config/                property.ts (times, address, brand), navigation.ts (tabs, feature flags)
src/data/                  guidebook.json (generated content), types.ts
src/lib/                   guidebook.ts (data layer), tokens.ts ({{token}} + Wi-Fi resolution)
src/components/            TabBar, AppHeader, ShareButton, BottomSheet, info/, topics/, map/, search/
src/app/(guide)/           pages with the bottom tab bar
src/app/print/             print / PDF view
src/app/api/wifi/          Wi-Fi unlock endpoint (only active when gated)
src/app/search-index.json/ search index, prerendered at build
```

## Phase 2 (planned, not built)

Guest commerce (Stripe extras, grocery pre-stocking, tipping, housekeeping, catering, rooftop requests) and per-booking access. Hooks are already in place:

- **Tab:** `src/config/navigation.ts` already lists a `Services` tab behind `features.services`. Turn it on and add `src/app/(guide)/services/` and `src/app/pay/…` routes.
- **Content:** all reads go through `src/lib/guidebook.ts`, so moving content to a CMS or database later only changes that module.
- **Access:** per-booking access can reuse the `?key=` pattern in `src/app/api/wifi/route.ts`.
