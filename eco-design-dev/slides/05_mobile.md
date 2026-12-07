---
layout: cover
background: https://cover.sli.dev
---

# 05 - Mobile

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Keep** an app and its updates small, and support **old** devices
- **Spare** the network: batching, local cache, offline, deferred sync
- **Spare** the battery: sensors, geolocation, background work, notifications, animations
- **Profile** energy, network and memory with **Android Studio** and **Xcode**
- **Choose** native, hybrid or PWA on real needs
- **Turn** Trailhead into an offline-first **PWA**

---

# Why mobile is special

- The device **is** the footprint: making phones dominates (chapter 01)
- A **battery** that wears with every charge cycle — and a worn battery is a
  common reason to replace a phone
- A **radio** that costs energy each time it wakes up
- **Storage** that fills up: apps, updates, caches
- **Networks** that vary: 5G in town, nothing on a trail

<br />

> Trailhead's users are **hikers**: on a mountain, with an old phone, at 15 % battery.

<!--
The red thread of the chapter: a hiker on a trail, poor coverage, a battery that must last the day. Every practice of the chapter serves that user.
-->

---

# Trailhead — the mobile baseline

| Anti-pattern | Cost |
|---|---|
| No manifest, no service worker | nothing works **offline**; everything downloaded again |
| "Near me": `watchPosition` with `enableHighAccuracy: true` | **GPS** on, continuously |
| Posting a review: one request each, **lost** offline | radio wake-ups, lost work |
| All routes **eagerly** imported | one big bundle before the first screen |
| Animations always on | CPU/GPU, and discomfort for some users |

<style>
table { font-size: 0.8em; }
</style>

<!--
Each line is a test of workshop 05. The same practices apply to a native app: the PWA is the way to practise them in the stack of the training.
-->

---
layout: section
---

# Size and devices

---

# App and update size

- Every **install** and every **update** is downloaded — by every user
- **Android**: App Bundles (per-device APKs), R8/ProGuard shrinking,
  resource shrinking, WebP/vector drawables
- **iOS**: app thinning, asset catalogs, on-demand resources
- **Web**: the bundle **is** the app — code splitting per route
- Watch the size **in the CI**, like a performance budget (chapter 06)

<br />

> A 200 MB app on a 32 GB phone is a reason to **change phone**.

<!--
Updates multiply the size by the frequency: a weekly release of a big app is a lot of data for millions of users. Release when there is something to release.
-->

---

# On-demand download

- Ship the **core**; download the rest **when it is used**
- **Android**: Play Feature Delivery (dynamic feature modules)
- **iOS**: On-Demand Resources
- **Web**: `import()` per route and per heavy component

```ts
const routes = [
  { path: '/', component: () => import('./pages/HomePage.vue') },
  { path: '/trails/:id', component: () => import('./pages/TrailPage.vue') },
  { path: '/about', component: () => import('./pages/AboutPage.vue') },
  { path: '/near-me', component: () => import('./pages/NearMePage.vue') },
];
```

<!--
The test of workshop 05 checks that the routes are lazy-loaded (dynamic imports in the router). Then `npm run build` shows one chunk per page.
-->

---

# Old OS, low-end devices

- Set the **minimum** OS version **low**, and **test** on it
  - Android `minSdk`, iOS deployment target, the web browserslist
- Test on a **low-end** device: little RAM, slow CPU, small screen
- **Graceful degradation**: a feature missing on an old OS is hidden, not a crash
- Avoid forcing updates that **drop** devices

<br />

> RGESN, Specifications: the oldest devices supported are **listed** — and
> **tested**.

<!--
Every drop of an old OS version is a group of phones that can no longer use the service. Check the share of old OS versions in the analytics before dropping one.
-->

---
layout: section
---

# Network

---

# The radio is expensive

- Waking the **cellular radio** costs energy — and it stays in a
  high-power state for a while after the last byte
- Ten small requests spread over a minute cost **more** than one batch
- So: **fewer**, **grouped** requests; nothing in the background without a reason

<div style="display: flex; gap: 2em;">
<div>

### Before

```ts
for (const review of pending) {
  await fetch('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(review),
  });
}
```

</div>
<div>

### After

```ts
await fetch('/api/reviews/batch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ reviews: pending }),
});
```

</div>
</div>

<!--
The "tail energy" of the radio is documented in Android's guide on optimising network access: the exact durations vary by network and device, so stay qualitative.
-->

---

# Local cache, offline first

- Cache the **app shell**: HTML, CSS, JS, icons — once, served locally
- Cache the **data** that was seen: the trails the user opened
- Read from the **cache**, update when the network is there
- **Offline** is not an error state: show what is known, queue what is done

<br />

| Resource | Strategy |
|---|---|
| App shell, fingerprinted assets | **cache first** |
| API — trails, reviews | **network first**, cache fallback |
| Photos | **cache first**, a **maximum** of entries |

<style>
table { font-size: 0.8em; }
</style>

<!--
These three strategies are the pure modules of workshop 05, tested without a browser. The maximum of entries keeps the photo cache from filling the phone.
-->

---

# The manifest

```json
{
  "name": "Trailhead",
  "short_name": "Trailhead",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#1f6f50",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

```html
<link rel="manifest" href="/manifest.webmanifest" />
```

- Installable, **no store**, no app download of tens of MB

<!--
Workshop 05: a manifest linked from index.html. Icons as PNG here because the manifest requires raster icons for most platforms; keep them small.
-->

---

# The service worker

```ts
async function route(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.mode === 'navigate') return networkFirst(new Request(SHELL), await caches.open(STATIC), () => fetch(request));
  if (pathname.startsWith('/api/')) return networkFirst(request, await caches.open(API), fetch);
  if (pathname.startsWith('/photos/')) return photo(request);
  return cacheFirst(request, await caches.open(STATIC), fetch);
}

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== worker.location.origin) return;
  event.respondWith(route(request));
});
```

- `photo()` is cache first, then `trimCache(cache, 60)`: the cache does not grow forever

<!--
Hand-written on purpose: it is 50 lines, and the team understands it. Workbox does the same with more options. The strategies (networkFirst, cacheFirst) live in pure modules, tested in Vitest.
-->

---

# Network first, cache fallback

```ts
export async function networkFirst(request: Request, cache: CacheLike, fetcher: Fetcher): Promise<Response> {
  try {
    const response = await fetcher(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}
```

- Testable with a **fake** cache and a **fake** fetch — no browser needed
- The fetch is **passed in**: no mock of what we own

<!--
The exact signatures are those of the workshop starter: check there. Cache and fetch are platform objects: passing them in is dependency injection, not mocking our own code.
-->

---

# Deferred sync: the offline queue

```ts
export function createReviewQueue({ storage, send }: { storage: ReviewStorage; send: (reviews: QueuedReview[]) => Promise<unknown> }) {
  const pending = (): QueuedReview[] => JSON.parse(storage.getItem(KEY) ?? '[]');
  const save = (reviews: QueuedReview[]) => storage.setItem(KEY, JSON.stringify(reviews));
  return {
    add: (review: QueuedReview) => save([...pending(), review]),
    pending,
    async flush() {
      const batch = pending();
      if (!batch.length) return 0;
      await send(batch);
      save(pending().slice(batch.length));
      return batch.length;
    },
  };
}
```

```ts
using _sync = syncReviewsWhenOnline(window);
```

- Reviews written offline are **kept**, and sent in **one** batch POST

<!--
Test of workshop 05: three reviews added offline, one call to send with the three of them when back online. The Background Sync API does the same from the service worker, but is not available in every browser: the online event is the portable version.
-->

---

# The batch endpoint

```ts
app.post('/api/reviews/batch', async (request, reply) => {
  const { reviews } = request.body as { reviews: NewReview[] };
  const insert = db.prepare(
    'INSERT INTO reviews (trail_id, rating, comment, created_at) VALUES (?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  for (const review of reviews) {
    insert.run(review.trailId, review.rating, review.comment, review.createdAt);
  }
  db.exec('COMMIT');
  return reply.code(201).send({ created: reviews.length });
});
```

- **One** request, **one** transaction
- Validate the body, cap the batch size

<!--
In production, add a JSON schema (Fastify validates it for free) with a maxItems on reviews, and roll back on error. Kept short on the slide.
-->

---
layout: section
---

# Energy

---

# Sensors and geolocation

<div style="display: flex; gap: 2em;">
<div>

### Before

```ts
navigator.geolocation.watchPosition(
  (position) => updateNearby(position.coords),
  showError,
  { enableHighAccuracy: true },
);
```

- **GPS** on, **continuously**, for a list of trails

</div>
<div>

### After

```ts
navigator.geolocation.getCurrentPosition(
  (position) => updateNearby(position.coords),
  showError,
  { enableHighAccuracy: false, maximumAge: 10 * 60 * 1000, timeout: 10_000 },
);
```

- **Once**, network-based, a position up to **10 min** old is fine

</div>
</div>

<br />

> "Trails near me" needs the **town**, not the **metre**.

<!--
creedengo's avoid-high-accuracy-geolocation rule reports enableHighAccuracy: true (chapter 06). Same for other sensors: the accelerometer, the camera, the torch (no-torch), the screen brightness (avoid-brightness-override), keeping the screen awake (avoid-keep-awake).
-->

---

# Background work and notifications

- **Background tasks**: only when needed; let the OS **group** them
  - Android **WorkManager** with constraints: charging, unmetered network
  - iOS **BGTaskScheduler**: the system picks the moment
- **No polling** in the background — push, or nothing
- **Notifications**: each one wakes the screen, the radio, the user
  - only what the user **asked** for, grouped, with **settings**
- **Wake locks**, keep-awake: released as soon as possible

<br />

> The best background task is the one that runs **while charging, on Wi-Fi** — or never.

<!--
Ask: how many notifications did your phone show today, and how many did you want? Notifications are also an attention issue (social impacts, chapter 01).
-->

---

# Animations

- Animations cost **CPU/GPU** every frame — and battery
- Only when they **help**: a transition that explains a change
- Respect the **user's setting**: `prefers-reduced-motion`
- No animation running **off screen** or in a hidden tab

```css
.card {
  transition: transform 200ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
}
```

<!--
Test of workshop 05: animations disabled under prefers-reduced-motion. It is also an accessibility requirement (WCAG 2.3.3, animation from interactions): a lighter app and a more accessible one.
-->

---

# Dark mode, brightness

- On **OLED** screens, dark pixels use **less** energy than bright ones
- On LCD screens, the backlight is on anyway: little difference
- Offer a **dark theme** — follow `prefers-color-scheme`
- **Never** force the brightness up from the app

<br />

> A small lever, after the network and the sensors.

<!--
Stay qualitative: the gain depends on the screen technology and the content. The creedengo rule avoid-brightness-override targets the APIs that set brightness programmatically (React Native / Expo brightness modules).
-->

---
layout: section
---

# Profiling

---

# Android Studio profilers

- **Power Profiler** (since Hedgehog) — measured power per rail (CPU, GPS,
  radio, display) on a **Pixel 6+**, Android 10+; elsewhere, the battery gauge
- **System Trace** — **wake locks**, **alarms** and **jobs** on the timeline
- **Network** — every request, its size, its timing — see the radio wake up
- **CPU** — method traces, the work on the main thread
- **Memory** — allocations, leaks, garbage collections

<br />

```text
App Inspection → Network Inspector     View → Tool Windows → Profiler
```

<!--
The tool windows and the energy profiler have moved between Android Studio versions (the Energy profiler is limited to some API levels, and newer versions surface power data through the System Trace / Power Profiler on supported devices). Check the version installed in the room before the session. A PWA in Chrome on Android can be profiled with chrome://inspect from the desktop.
-->

---

# Xcode Instruments

- **Energy Log** — CPU, network, location, display, sleep/wake on a real device
- **Network** — connections and traffic per process
- **Time Profiler** — where the CPU goes
- **Allocations**, **Leaks** — memory
- Xcode's **Energy Impact** gauge in the debug navigator: a quick look while
  running

<br />

```text
Product → Profile (⌘I) → pick a template
```

<!--
Energy profiling is meaningful on a real device, not the simulator. Safari's Web Inspector on macOS can inspect a PWA running on an iPhone.
-->

---

# A profiling session

1. A **real** device, battery mode, Wi-Fi **off**, 4G — or a throttled profile
2. One **journey**: open, search, open a trail, "Near me", post a review
3. Record **network**, **CPU**, **energy** — then leave the app **idle** a minute
4. Look for: requests **while idle**, **GPS** that stays on, **wake-ups**,
   long tasks
5. Fix one thing, record **again**, compare

<br />

> The **idle** minute tells as much as the journey.

<!--
The guided part of workshop 05. Without Android Studio or Xcode: Chrome remote debugging (chrome://inspect) on an Android phone, Network + Performance panels, and the "Sensors" panel to emulate a location.
-->

---

# Native, hybrid or PWA?

| | PWA | Hybrid (Capacitor, React Native, Flutter) | Native |
|---|---|---|---|
| **Install size** | none / tiny | medium: runtime included | smallest possible |
| **Stores** | no | yes | yes |
| **Offline, cache** | service worker | yes | yes |
| **Device APIs** | many, not all — iOS behind | most | all |
| **Codebases** | one, the web | one | one per platform |
| **Old devices** | the browser's support | the framework's minimum | the minimum you set |

<br />

> Choose on **real needs**: which device APIs, which users, which team — not on fashion.

<style>
table { font-size: 0.75em; }
</style>

<!--
Trailhead needs a list, a page, a location and offline: a PWA covers it, with no store download. A hiking app tracking a route for hours in the background would push toward native. Check the current state of PWA support on iOS before the session.
-->

---

# The mobile checklist

<div style="display: flex; gap: 2em;">
<div>

### Size and network

- Small **app** and **updates**; code split, on demand
- **Old** OS supported and tested
- **Batch** requests, **cache** locally
- **Offline** first, **deferred** sync

</div>
<div>

### Energy

- **Location** once, low accuracy, cached
- **Sensors**, wake locks: off as soon as possible
- **Background** work grouped, on charge and Wi-Fi
- **Notifications** the user asked for
- **Animations** that respect `prefers-reduced-motion`
- **Profile** — and the idle minute

</div>
</div>

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 05 — An offline-first PWA, and profiling

workshops/05_mobile/

`workshops/05_mobile`

<!--
2 h. The starter is the solution of workshop 04. Code part (1 h 30): manifest, service worker and its cache strategies, the offline review queue and its batch endpoint, geolocation, lazy routes, reduced motion. Guided part (30 min): profile a journey with Chrome remote devtools, Android Studio or Xcode Instruments, and review the network and background tasks.
-->
