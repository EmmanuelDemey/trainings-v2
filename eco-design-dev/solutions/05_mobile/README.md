# TP 5 — An offline-first PWA, and profiling: the solution

> Installable, readable offline, three reviews written without signal sent in one request when the network comes back, one coarse position per click instead of a GPS watch, and a home page that no longer downloads the code of the other pages.

## What changed, and why

| # | Finding | Where | Fix | Why |
|---|---|---|---|---|
| 1 | No manifest | `web/public/manifest.webmanifest`, `web/index.html`, `scripts/generate-icons.mjs` | `name`, `short_name`, `start_url: /`, `display: standalone`, theme and background colours, icons 192 and 512 (PNG with a 16-colour palette: 1.0 kB and 2.5 kB), `<link rel="manifest">` + `<meta name="theme-color">` | Installable from the browser: no store download, no runtime to ship, updates are the web's. |
| 2 | Nothing offline | `web/src/offline/strategies.ts`, `web/src/sw.ts` | Hand-written service worker. Precache of `/` and the files it loads (`assetsOf`); navigations and `/api/` **network first, cache fallback**; hashed assets **cache first**; photos cache first, **trimmed to 60 entries** | The trail is read where the signal is weak. The API stays fresh online; the cache is only the fallback. The photos cache is bounded: no unbounded growth on the phone's storage. |
| 3 | — | `vite.config.ts` | `sw.ts` built as a second entry, to `dist/sw.js` without a hash | The service worker URL must be stable; its strategies are the same tested TS module as the app. |
| 4 | — | `web/src/offline/register.ts`, `web/src/main.ts` | Registered only when `import.meta.env.PROD` and `'serviceWorker' in navigator` | No stale cache in development, no error on a browser without service workers. |
| 5 | A review posted offline is lost; one request per review | `web/src/offline/review-queue.ts`, `reviews.ts`, `ReviewForm.vue`, `api.ts` | Queue saved in `localStorage`, filled when `navigator.onLine` is false or `fetch` rejects; `flush()` sends **all** pending reviews in **one** `POST /api/reviews/batch` on the `online` event; kept if the send fails | Each request wakes the radio, which stays in a high-power state for seconds after. One batch = one wake-up. And nothing is lost. |
| 6 | — | `server/app.ts` | `POST /api/reviews/batch`: an array of 1 to 50, every review validated, trails checked in one `IN (…)` query, all inserted in **one transaction** (`BEGIN`/`COMMIT`, `ROLLBACK` on error), `201` with the stored rows | All or nothing; one disk sync instead of N; the size cap protects the server. |
| 7 | "Near me": `watchPosition`, `enableHighAccuracy: true`, on page open | `NearMePage.vue` | A **"Find trails near me"** button; `getCurrentPosition` once, `{ enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 }` | GPS is one of the most power-hungry sensors. Wi-Fi/cell positioning is enough to sort trails, a position under 10 minutes old costs nothing, and the user decides when. |
| 8 | All pages in one bundle | `web/src/router.ts` | `TrailPage`, `NearMePage`, `AboutPage` lazy-loaded with `() => import(…)`; `HomePage` stays in the entry | The first page loads only its own code. |
| 9 | No reduced-motion support | `web/src/style.css` | `@media (prefers-reduced-motion: reduce)` setting `animation` and `transition` to `none` | Respects the user's setting, and saves GPU work on the next animations someone adds. |

## The measures

Production build (`npm run build && npm start`), Node 24, Chromium driven by
Playwright (`playwright-chromium` of the training folder).

### Bundle

| | Before (04) | After (05) |
|---|---|---|
| JS chunks | 1 | 4 (+ `sw.js`, 1.5 kB) |
| Entry chunk (`index-*.js`) | 104.2 kB · 40.1 kB gzip | 100.2 kB · 38.8 kB gzip |
| Trail page chunk | in the entry | 5.3 kB · 2.4 kB gzip |
| About · Near me chunks | in the entry | 1.5 kB · 1.2 kB |

**Read it critically**: the pages are small, Vue and the router are most of the
entry. Code splitting saves 4 kB on the home page here — the gain grows with
the pages (a map library, a chart, an editor would move out of the entry). The
price: one more request when the user opens a trail, then cached by the
service worker.

### Offline and reviews

| | Before (04) | After (05) |
|---|---|---|
| Trail page reloaded offline | browser error page | the trail, its photo and its reviews (from the caches) |
| 3 reviews online | 3 `POST` | 3 `POST` (unchanged: online, a review is sent at once) |
| 3 reviews written offline, then back online | 3 failed `POST`, 3 reviews lost | **0** request offline, **1** `POST /api/reviews/batch` back online, 3 reviews stored |

Checked in Chromium (`context.setOffline(true)`): `sw.js` activated and
controlling the page, caches `trailhead-static-v1` (`/`, entry JS and CSS,
manifest, icon, trail chunk), `trailhead-api-v1` (`/api/trails/5`),
`trailhead-photos-v1`; the trail page reloads offline; three reviews posted
offline show *"3 reviews will be sent together when you are back online"*, stay
in `localStorage`, then one `POST /api/reviews/batch` answers `201` with 3
reviews, the queue is empty, and the trail has them on the server.

### Geolocation

| | Before (04) | After (05) |
|---|---|---|
| When | on page open | on click |
| API | `watchPosition` (updates until the page is left) | `getCurrentPosition`, 1 call per click |
| Options | `enableHighAccuracy: true` | `enableHighAccuracy: false`, `maximumAge: 600000`, `timeout: 10000` |

Checked in Chromium with an emulated position: 0 call on page open, 1
`getCurrentPosition` with these options after the click, 0 `watchPosition`, 12
trails listed.

## The guided part

There is no code answer for the profiling. What the group should find:

- **Before**, on "Near me", the GPS rail (Power Profiler, Pixel 6+) or the
  location row (Instruments Energy Log) stays active as long as the page is
  open; **after**, nothing until the click, then one short fix, often no GPS at
  all.
- During the **idle minute**, the 05 build sends **no** request: no polling
  (removed in 03), no sync timer. The service worker wakes only on a fetch or
  the `online` event.
- Posting reviews offline then online: one radio burst instead of several.
- **Native, hybrid or PWA**: Trailhead needs a list, a page, a coarse position
  and offline reading — a PWA covers it with no store install. A tracker that
  records a route for hours, screen off, needs background location: native
  (or hybrid with native plugins) — and then the energy of that location is
  the first thing to profile.

## Checking

```bash
npm test            # every spec green
npm run typecheck
npm run build
```
