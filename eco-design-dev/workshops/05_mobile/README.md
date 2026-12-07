# TP 5 — An offline-first PWA, and profiling

> Make Trailhead installable and usable without a network, post three reviews written on the trail in one request instead of three lost ones, ask for the position once instead of following the GPS, ship each page only when it is visited — then profile a journey on a real phone.

**Duration**: 2 h (1 h 30 of code, 30 min of guided profiling) · **Chapter**: 5 — Mobile

## Goal

After workshop 4, Trailhead is light on the wire. On a phone, at the start of a
trail, it is still fragile and greedy:

- nothing works **offline**: no manifest, no service worker, a reload without
  network is the dinosaur page;
- a review posted with no signal is **lost**, and each review online is one
  request, one radio wake-up;
- "Near me" calls `navigator.geolocation.watchPosition` with
  `enableHighAccuracy: true` as soon as the page opens: the **GPS** stays on as
  long as the page is open;
- every page is in **one bundle**: the home page downloads the code of the
  trail page, the "Near me" page and the About page;
- nothing respects the user's **reduced motion** setting.

Fix these, then measure on a real device what the radio, the CPU and the GPS
do during a journey — and during the minute after it.

## Setup

```bash
cd workshops/05_mobile
npm install
npm run build && npm start        # http://localhost:3000
```

A service worker only runs in **production** (`npm run build && npm start`) and
on `localhost` or HTTPS. While you code, `npm run dev:server` + `npm run
dev:web` still work, without the service worker.

The files to write are already there, with functions that throw
`TODO workshop 05`: `web/src/offline/strategies.ts`,
`web/src/offline/review-queue.ts`, `web/src/offline/reviews.ts` and
`web/src/offline/register.ts`. The rest is in `server/app.ts`,
`web/src/pages/NearMePage.vue`, `web/src/components/ReviewForm.vue`,
`web/src/router.ts`, `web/src/main.ts`, `web/src/style.css`, `web/index.html`,
`vite.config.ts` and `web/public/`.

## Part 1 — Code (1 h 30)

### 1. Measure first

With the app running (`npm run build && npm start`), in the devtools:

1. **Network**, *Disable cache* ticked, **Offline** throttling: reload a trail
   page. What do you get?
2. Back online, open the **Application** panel: *Manifest*, *Service workers*.
3. Look at the output of `npm run build`: how many JavaScript files, how heavy?
4. Post three reviews on a trail: how many `POST` requests? Switch to
   **Offline** and post one more: where is it?
5. Open "Near me", **Sensors** panel (⋮ → More tools → Sensors) set to a
   location: when is the position asked for? How often?

Keep the numbers: build chunks, requests per review, geolocation calls.

### 2. The manifest — `web/public/manifest.webmanifest`, `web/index.html`

Write the manifest: `name`, `short_name`, `start_url` (`/`), `display`
(`standalone`), `theme_color`, `background_color`, and two icons, **192×192**
and **512×512**, in `web/public/icons/`. Keep the icons small (under 10 kB
each): a flat drawing, a few colours, PNG with a palette — `sharp` is already
installed if you want to generate them from an SVG.

In `web/index.html`: `<link rel="manifest" href="/manifest.webmanifest" />` and
`<meta name="theme-color" content="#…" />`.

### 3. The cache strategies — `web/src/offline/strategies.ts`

Pure functions, tested without a browser: they take the `Request`, a `cache`
(the methods `match`, `put`, `keys`, `delete` of the Cache API) and a `fetcher`.

- `cacheFirst(request, cache, fetcher)`: answer from the cache if it is there;
  otherwise fetch, keep a copy (`response.clone()`) if the response is `ok`,
  and answer it. For the built assets (their name has a hash: they never
  change) and the photos.
- `networkFirst(request, cache, fetcher)`: fetch, refresh the cache, answer;
  if the fetch **rejects** (no network), answer the cached copy; if there is
  none, fail. For the API and the HTML page.
- `trimCache(cache, maxEntries)`: delete the oldest entries (the first of
  `cache.keys()`) until at most `maxEntries` are left. The photos cache must
  not grow forever on a 32 GB phone.
- `assetsOf(html)`: the local URLs a page loads (`<script src>`, `<link href>`
  except `preconnect`, `dns-prefetch` and `icon`) — what to precache.

### 4. The service worker — `web/src/sw.ts`, `vite.config.ts`, `web/src/offline/register.ts`, `web/src/main.ts`

1. Write `web/src/sw.ts`, hand-written, no library:
   - `install`: fetch `/`, put it in a `trailhead-static-v1` cache with
     the files of `assetsOf(html)`, then `skipWaiting()`;
   - `activate`: delete the caches of older versions, then `clients.claim()`;
   - `fetch`, for `GET` requests of the same origin only: navigations →
     `networkFirst` on `/`; `/api/` → `networkFirst` in `trailhead-api-v1`;
     `/photos/` → `cacheFirst` then `trimCache(…, 60)` in `trailhead-photos-v1`;
     the rest → `cacheFirst` in the static cache.
2. Build it as a **second entry** of Vite, at the root of `dist`, without a
   hash (its URL must not change):
   `build.rolldownOptions.input = { index: 'web/index.html', sw: 'web/src/sw.ts' }`
   and `output.entryFileNames` returning `sw.js` for the `sw` chunk,
   `assets/[name]-[hash].js` for the others.
3. `registerServiceWorker({ navigator, production, url = '/sw.js' })`: register
   only when `production` is true **and** the browser has
   `navigator.serviceWorker`. Call it from `main.ts` with
   `production: import.meta.env.PROD`.

Why not on every page load in development? A service worker that caches the
dev server's modules is a debugging nightmare — and in production, the cache
must be versioned: change `v1` when the strategy changes.

### 5. The offline review queue — `web/src/offline/review-queue.ts`, `web/src/offline/reviews.ts`, `web/src/components/ReviewForm.vue`

1. `createReviewQueue({ storage, send })` returns:
   - `add(review)`: append the review (`{ trail_id, author, rating, comment }`)
     to the queue, **saved** in `storage` (a `localStorage`): it must survive a
     reload of the page;
   - `pending()`: the reviews waiting;
   - `flush()`: call `send` **once** with **all** the pending reviews, then
     empty the queue and return how many were sent. If `send` fails, keep
     them. A review added while the batch travels must stay in the queue.
2. In `web/src/api.ts`, add `postReviews(reviews)`: `POST /api/reviews/batch`
   with the array. In `reviews.ts`, give it as `send` to the shared
   `reviewQueue`.
3. `syncReviewsWhenOnline(window)`: flush on the `online` event (and once at
   start if online); return a `Disposable` that removes the listener. Call it
   from `main.ts`.
4. `ReviewForm.vue`: when `navigator.onLine` is false, or when `postReview`
   fails with a network error (`TypeError`), `add` the review to the queue and
   show `role="status"`: *"… will be sent together when you are back online"*.

### 6. The batch endpoint — `server/app.ts`

`POST /api/reviews/batch` takes an **array** of 1 to 50 reviews
`{ trail_id, author, rating, comment }`:

- `400` if the body is not an array, is empty or too long, or if one review is
  invalid (rating outside 1–5, empty author or comment);
- `404` if one trail does not exist;
- otherwise insert them **all in one transaction** (`BEGIN` … `COMMIT`,
  `ROLLBACK` on error): all or nothing — and one disk sync instead of N.
  Answer `201` with the stored reviews and their `id`.

### 7. Geolocation once — `web/src/pages/NearMePage.vue`

- No position asked when the page opens: a **"Find trails near me"** button.
- `navigator.geolocation.getCurrentPosition(success, error, options)`, **once**
  per click, never `watchPosition`;
- `options`: `enableHighAccuracy: false` (Wi-Fi and cell towers, not the GPS:
  a radius of a few hundred metres is enough to sort trails),
  `maximumAge: 600000` (a position of less than 10 minutes known by the device
  costs nothing), `timeout: 10000`.
- On error, a `role="alert"` message that says the position could not be got.

### 8. Code splitting — `web/src/router.ts`

The home page stays in the main bundle (it is the first one seen); the others
become `component: () => import('./pages/TrailPage.vue')`. Build again: how
many chunks? What is left in `index-*.js`?

### 9. Reduced motion — `web/src/style.css`

Add a `@media (prefers-reduced-motion: reduce)` block that sets `animation`
and `transition` to `none` on every element. Trailhead has few animations
today: the rule protects the next ones. Test it in the devtools: **Rendering**
→ *Emulate CSS media feature prefers-reduced-motion*.

### 10. Check it for real

`npm run build && npm start`, then in Chrome:

1. **Application** → *Service workers*: `sw.js` activated. *Cache storage*:
   the three caches.
2. Open a trail page, then **Network** → *Offline* and reload: the page and its
   reviews are there.
3. Still offline, post three reviews: the status message, zero `POST`. Back
   **online**: **one** `POST /api/reviews/batch`, and the reviews are on the
   server.
4. "Near me": nothing until you click; one position, no GPS.
5. **Lighthouse** → the PWA checks in *Best practices* / the *Application*
   panel: installable.

Fill in:

| | Before | After |
|---|---|---|
| JS chunks · size of the entry chunk | | |
| Trail page reloaded offline | | |
| Requests to post 3 reviews (offline, then online) | | |
| Geolocation: calls · high accuracy · when | | |

## Part 2 — Guided: profile a journey on a real device (30 min)

In pairs, one phone per pair. The journey: **open the home page, search,
open a trail, "Near me", post a review** — then **leave the app idle for one
minute**, screen on. Record it before (workshop 04 build) and after (this one)
if you have time; otherwise, one recording and a reading of it.

### Android: Chrome remote debugging

1. On the phone: *Settings → About phone*, tap *Build number* seven times, then
   *Developer options → USB debugging*.
2. Plug the phone, open `chrome://inspect/#devices` on the desktop, tick
   *Discover USB devices*. To reach your laptop's server from the phone, use
   *Port forwarding*: `3000` → `localhost:3000`.
3. Open `http://localhost:3000` in Chrome on the phone, click **inspect**:
   the same devtools, on the phone's real CPU and network.
4. **Network** panel: the requests of the journey, and of the idle minute.
   **Performance** panel: record the journey, look at the long tasks and at
   the main thread while idle. **Application**: the service worker and its
   caches on the device.

### Android Studio profilers

The Android Studio profiler works on apps you build (a native app, or a
Capacitor/TWA wrapper of the PWA): select the process, then a **task**.

- **Network Inspector** (*App Inspection*): every request of the app, its size
  and timing. Watch how often the radio wakes up.
- **CPU** (*System Trace*): threads, wake-ups, what the CPU does while
  idle.
- **Power**: the old **Energy Profiler** (estimated energy of CPU, network and
  location, wake locks, alarms, jobs) is no longer the way to go in recent
  Android Studio versions. Since **Hedgehog**, the **Power Profiler** shows
  the power **measured** on each rail (CPU big/mid/little, display, GPS, WLAN,
  cellular…) in the System Trace — on **Pixel 6 and later**, Android 10+
  (ODPM). Other devices only give the battery gauge (capacity, charge,
  current). Check which version and which device you have before the session.

ODPM measures the **whole device**, not your app: close the other apps, and
repeat each scenario.

### iOS: Safari Web Inspector and Xcode Instruments

1. On the iPhone: *Settings → Apps → Safari → Advanced → Web Inspector*. On the
   Mac: Safari → *Settings → Advanced → Show features for web developers*.
2. Plug the iPhone, Safari on the Mac → **Develop** → the iPhone → the page
   (in Safari, or the PWA added to the home screen): **Network** and
   **Timelines** for the journey.
3. **Xcode → Open Developer Tool → Instruments**, pick the device and
   attach to the process (Safari, or the home-screen web app):
   - **Energy Log**: CPU, network, location, display, sleep/wake — on a real
     device only;
   - **Network**: connections and traffic of the process;
   - **Time Profiler**: where the CPU time goes.
   For a native app, Xcode's debug navigator also has an **Energy Impact**
   gauge for a quick look while running.

### Review: network and background tasks

For the journey and the idle minute, answer as a group:

| Question | What you saw | Fix |
|---|---|---|
| **Polling**: a request every N seconds while nothing changes? | | |
| **Sync**: one request per item, or one batch? Only when online? | | |
| **Notifications**: asked for on first visit, or when the user wants them? Push that wakes the device for nothing? | | |
| **Wake locks** (`navigator.wakeLock`): released as soon as possible? | | |
| **Sensors**: GPS, accelerometer, camera: still on after use? High accuracy needed? | | |
| **Timers** (`setInterval`) and **animations** running in a hidden tab? | | |
| **Requests during the idle minute**: how many, which? | | |

### Discussion: native, hybrid or PWA?

For Trailhead (a list, a page, a position, offline, reviews), then for a
**hiking tracker** that records a route for 6 hours, screen off:

- what does each need from the device (background location, offline maps,
  notifications, store presence)?
- what does each cost to download and update — a PWA has no store install, a
  hybrid app carries its runtime, a native app is the smallest but one per
  platform?
- which old devices does each support: the browser's, the framework's
  minimum, the one you set?
- what does iOS allow a PWA to do today (push since iOS 16.4 for home-screen
  apps, no background sync)?

## Checking your work

```bash
npm test
```

On the starter, the specs of the ten new files are red:
`tests/web/manifest.test.ts`, `offline-strategies.test.ts`,
`review-queue.test.ts`, `offline-reviews.test.ts`, `service-worker.test.ts`,
`near-me.test.ts`, `routes.test.ts`, `motion.test.ts`,
`tests/server/reviews-batch.test.ts` and `tests/server/bundle.test.ts` (it runs
`vite build` into a temporary folder and expects several JS chunks, `sw.js`
without imports, and the manifest). The specs of the earlier workshops stay
green. You are done when every test is green and `npm run typecheck` still
passes.

## Going further

- **Background Sync**: `registration.sync.register('reviews')` lets the
  browser send the queue even if the page is closed — Chromium only. What does
  the `online` event miss that it does not?
- **Offline maps**: what would it cost to cache map tiles for a trail? How many
  tiles, how many MB, for how many users who never go offline?
- **Update size**: change one line of `HomePage.vue` and build. Which files
  change name? What does a returning user download? Compare with a native app
  update on a store.
- **Old devices**: `Symbol.dispose` and `using` are recent; which browsers
  does the app support, and what would a `browserslist` and a polyfill add?

## Useful links

- [MDN — Web app manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest)
- [MDN — Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [MDN — Geolocation.getCurrentPosition()](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [Chrome — Remote debug Android devices](https://developer.chrome.com/docs/devtools/remote-debugging)
- [Android Studio — Profile your app performance](https://developer.android.com/studio/profile)
- [Android Studio — Power Profiler](https://developer.android.com/studio/profile/power-profiler)
- [Apple — Instruments](https://developer.apple.com/documentation/xcode/instruments)
- [RGESN 2024 — Front-end and UX criteria](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
