# TP 3 — A sober front end: the solution

> The Trailhead home page from 9.8 MB to 1.8 MB, the trail page from 4.5 MB and 38 requests to 119 kB and 6 — every feature kept. What is left on the home page is the API's JSON: workshop 4.

## What changed, and why

| # | Finding | Where | Fix | Why |
|---|---|---|---|---|
| 1 | Trail photos: 1,600 px PNGs (≈ 1 MB each) shown at ≈ 350 px, no size, all loaded at once | `TrailCard.vue` | `<picture>`, AVIF then WebP, 320 / 640 px, `srcset` + `sizes`, `width`/`height`, `loading="lazy"`, `decoding="async"` | A 640 px AVIF weighs ≈ 4 kB: 250× less. Lazy: below the fold, a photo is fetched only if the user scrolls to it. `width`/`height`: no layout shift. |
| 2 | Hero: a 2,400 px PNG, 1.3 MB | `HomePage.vue` | AVIF/WebP 1,200 px, sized, `fetchpriority="high"`, **not** lazy | It is the largest element of the first screen: the browser must fetch it first. |
| 3 | Two Google Fonts families, 11 weights | `index.html`, `style.css` | `system-ui, …` for the text, `Charter, Georgia, serif` for the titles | 3 requests and ≈ 145 kB less, no third-party DNS/TLS, no flash of invisible text. |
| 4 | `moment` with every locale, for "3 days ago" | `dates.ts` | `Intl.RelativeTimeFormat` | Built in every browser. |
| 5 | `lodash` for `sortBy`, `uniq`, `meanBy`, `round`, `debounce` | pages | `toSorted`, `new Set`, `reduce`, `Math.round`, `setTimeout` | Native. With 4 and 5: the bundle goes from 474 kB to 104 kB (144 → 40 kB gzipped). |
| 6 | OpenStreetMap iframe loaded on arrival | `TrailPage.vue` | "Show the map" button, iframe inserted on click | Most visitors never look at the map. |
| 7 | YouTube iframe, `autoplay=1` | `TrailPage.vue` | Local poster + "Play the video" button, iframe inserted on click | The player alone is ≈ 1 MB of JS and the video starts streaming — 1.2 MB in the first seconds — for nobody. |
| 8 | `/api/trails` fetched every 10 s | `HomePage.vue` | Fetched once, on mount | 6 requests a minute per open tab, 1.6 MB each, for data that changes a few times a year. |
| 9 | FAQ: a JS accordion (`ref` + `v-if`) | `AboutPage.vue` | `<details>`/`<summary>`, `FaqAccordion.vue` deleted | Native, accessible, works without JS, answers found by Ctrl+F. |

`scripts/generate-assets.mjs` now writes only the AVIF and WebP variants; the
PNGs are gone from `web/public/photos` (13 files, 18 MB → 50 files, 240 kB).

## The measures

Production build, `npm start`, Chromium through Playwright, cache disabled,
page scrolled to the bottom then left 3 s alone — the EcoIndex protocol of
`scripts/lib/page.mjs`.

| Page | | DOM | Requests | Transferred | EcoIndex |
|---|---|---|---|---|---|
| Home `/` | before | 152 | 14 (+ 6 a minute) | 9,836 kB | 73.7 — **B** |
| | after | 188 | 11 | 1,791 kB | 79.0 — **B** |
| Trail `/trails/5` | before | 203 | 38 | 4,500 kB | 69.1 — **C** |
| | after | 207 | 6 | 119 kB | 87.2 — **A** |
| About `/about` | before | 52 | 6 | 612 kB | 90.8 — **A** |
| | after | 42 | 3 | 107 kB | 94.5 — **A** |

**Read them critically.**

- The home page went from 9.8 MB to 1.8 MB, and its grade did not move. The
  EcoIndex weighs the DOM three times as much as the size, and the size scale is
  logarithmic: 8 MB less is only a few points. The **device and the network**
  feel the difference — the Network panel shows it, the score much less.
- Its DOM *grew*: each card's `<img>` is now a `<picture>` with two `<source>`s.
  That is a fair trade; still, the score counts it against you.
- Of the 1.8 MB left on the home page, 1.65 MB is `/api/trails`: every trail
  with its long description, filtered and paginated in the browser. That is the
  back end's job — **workshop 4**.
- The About page was already grade A. It still costs 104 kB of JavaScript to
  show three paragraphs: see *Going further*.

## Going further: prerender the About page

The About page is the same for every visitor. Served as a static HTML file
(about 3 kB with its inline styles), it needs one request instead of three and
no JavaScript: the EcoIndex barely moves — it was already A — but the transfer
and the CPU time on a low-end phone drop by an order of magnitude. That is the
cost of rendering client-side what could be rendered once, at build time.

## Checking

```bash
npm test            # every spec green
npm run typecheck
```
