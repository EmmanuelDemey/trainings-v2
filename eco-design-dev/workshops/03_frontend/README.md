# TP 3 — A sober front end

> Take the Trailhead front end from 10 MB to under 2 MB on the home page: right-sized pictures, no webfont, no heavy libraries, third parties behind facades, no polling, native HTML.

**Duration**: 2 h (15 min to measure, 1 h 30 of fixes, 15 min to measure again) · **Chapter**: 3 — Front end

## Goal

**Trailhead** lists 2,000 hiking trails. Its front end does what too many do:
1,600 px PNGs shown at 300 px, two Google Fonts families, `moment` with all its
locales and the whole of `lodash` for three functions, a YouTube player and an
OpenStreetMap iframe loaded before anyone asks for them, the list fetched again
every 10 seconds, and a JavaScript accordion where HTML has one built in.

Fix the **front end only**. The API is heavy too — it sends every trail with
every column, 1.6 MB of JSON — but that is workshop 4: leave `server/` alone.

## Setup

```bash
cd workshops/03_frontend
npm install
npm run build && npm start        # http://localhost:3000
```

While you work, run the API and Vite side by side, with hot reload:

```bash
npm run dev:server                # the API, on :3000
npm run dev:web                   # the front end, on :5173, /api proxied to :3000
```

The code to change is in `web/`: `index.html`, `src/style.css`,
`src/components/`, `src/pages/`, `src/dates.ts`. The specs are in `tests/web/`.

## Steps

### 1. Measure first

Build and start the app (`npm run build && npm start`), then open
http://localhost:3000/, http://localhost:3000/trails/5 and
http://localhost:3000/about in Chrome or Edge, devtools open on the **Network**
panel, **Disable cache** ticked. For each page, note the number of requests, the
**transferred** size and the **resources** size, and the EcoIndex given by the
**GreenIT-Analysis** extension. Leave the home page alone one minute: what does
the Network panel show?

Optionally, from this folder, with the app running:

```bash
node ../../scripts/measure-url.mjs http://localhost:3000/
```

It prints the EcoIndex of the page: DOM, requests, size, score and grade. Keep
these numbers: they are your **baseline**.

### 2. Pictures — `scripts/generate-assets.mjs`, `web/src/components/TrailCard.vue`, `web/src/pages/HomePage.vue`

1. In `scripts/generate-assets.mjs`, write, next to each PNG, an **AVIF** and a
   **WebP** at **320** and **640** px wide (`<name>-320.avif`,
   `<name>-640.webp`…), and a **1200** px hero (`hero-1200.avif`,
   `hero-1200.webp`). `sharp(...).resize(width).avif({ quality: 50 })` does it.
   Run `npm run generate-assets`. Then remove the PNGs: nothing should use them
   any more.
2. In `TrailCard.vue`, wrap the photo in a `<picture>`: one `<source>` per
   format, each with a `srcset` (`/photos/lake-320.avif 320w, /photos/lake-640.avif 640w`)
   and a `sizes` that says how wide the card is shown. Give the `<img>`
   `width`, `height`, `loading="lazy"` and `decoding="async"`, and a WebP as
   `src`.
3. In `HomePage.vue`, do the same for the hero, but it is the first thing seen:
   **not** lazy, `fetchpriority="high"`, sized.

### 3. Fonts — `web/index.html`, `web/src/style.css`

Remove the Google Fonts `<link>`s. Use the **system font stack**
(`font-family: system-ui, …`) for the text, and a serif one already on the
device (Charter, Georgia…) for the titles.

### 4. JavaScript weight — `web/src/dates.ts`, `web/src/pages/*.vue`, `package.json`

1. Rewrite `timeAgo` in `dates.ts` with **`Intl.RelativeTimeFormat`**: `"3 days ago"`,
   `"5 hours ago"`. Then `npm uninstall moment`.
2. Replace `_.sortBy`, `_.uniq`, `_.meanBy`, `_.round` and `_.debounce` with
   `Array.prototype.toSorted`, `new Set`, `reduce`, `Math.round` and a
   `setTimeout`. Then `npm uninstall lodash @types/lodash`.
3. `npm run build` again: how big is the JavaScript bundle now?

### 5. Third parties behind facades — `web/src/pages/TrailPage.vue`

1. **Map**: instead of the OpenStreetMap `<iframe>`, show a **"Show the map"**
   button; the iframe (title `Map of the trail`) is inserted only on click.
2. **Video**: no autoplay. Show a local **poster** image (alt text mentioning
   the video) and a **"Play the video"** button; the YouTube iframe (title
   `Video of the trail`) is inserted only on click.

Reload the trail page with the Network panel open: how many requests to
`youtube-nocookie.com`, `googlevideo.com` and `openstreetmap.org` now?

### 6. No polling — `web/src/pages/HomePage.vue`

The home page fetches `/api/trails` every 10 seconds, for trails that change a
few times a year. Fetch them **once**, when the page is mounted.

### 7. Native HTML — `web/src/pages/AboutPage.vue`, `web/src/components/FaqAccordion.vue`

Replace the `FaqAccordion` component (a `ref`, a click handler, a `v-if`) with
`<details>` and `<summary>`: the answers stay in the page, open without
JavaScript, and are found by the browser's search. Delete `FaqAccordion.vue`.

### 8. Measure again

`npm run build && npm start`, and the same measures as in step 1. Fill in:

| Page | Before (requests · transferred · EcoIndex) | After |
|---|---|---|
| Home | | |
| Trail | | |
| About | | |

## Checking your work

```bash
npm test
```

On the starter, the specs of `tests/web/` are red: that is the to-do list. You
are done when every test is green and `npm run typecheck` still passes. The
specs check the `<picture>` and its attributes, the hero, the map and video
facades, that `moment` and `lodash` are gone from `package.json` and from
`web/src`, that `timeAgo` uses `Intl.RelativeTimeFormat`, that `index.html`
loads nothing from `fonts.googleapis.com`, that the home page fetches the trails
**once in a minute**, and that the FAQ is made of `<details>`/`<summary>`.

## Going further

- **Prerender the About page.** It is the same for every visitor, yet it needs
  the whole Vue bundle to show three paragraphs. Write it as a static
  `web/public/about.html` (or prerender it at build time), serve it, and compare
  the EcoIndex and the transferred size of the static page with the
  client-rendered one.
- Throttle the network to **Slow 4G** and the CPU to **4× slowdown** in the
  devtools: compare the time to the first card, before and after.
- Run **Lighthouse** on the trail page: which third-party findings are gone?
- Look at the remaining weight of the home page: what is left, and which
  workshop will deal with it?

## Useful links

- [MDN — responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images)
- [MDN — lazy loading](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading)
- [MDN — `fetchpriority`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#fetchpriority)
- [MDN — Intl.RelativeTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat)
- [MDN — `<details>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details)
- [Modern Font Stacks](https://modernfontstacks.com/)
- [You might not need lodash](https://youmightnotneed.com/lodash)
- [web.dev — third-party facades](https://developer.chrome.com/docs/lighthouse/performance/third-party-facades)
- [RGESN 2024 — Front-end criteria](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
