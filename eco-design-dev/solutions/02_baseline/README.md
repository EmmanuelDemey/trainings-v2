# TP 2 — Baseline: a sample protocol, baseline and budget

> The expected outcome of workshop 2: Trailhead's baseline on four pages and three journeys, the tools compared, a protocol to repeat in workshop 7, and a budget per page and per journey.

**The numbers below are indicative, measured on the instructor's machine;
yours will differ.** Values written `≈` are orders of magnitude, rounded on
purpose: do not compare your second decimal with them. What must match is the
**shape**: which page is heaviest, which files dominate, which tool sees what.

## The protocol

| | |
|---|---|
| **Build** | `npm run build && npm start` in `workshops/03_frontend` — never the dev server (unminified, no hashing, HMR socket) |
| **Data** | the seed is deterministic: same trails, same reviews on every machine |
| **Browser** | Chromium of Playwright for the terminal; Chrome stable for devtools and GreenIT-Analysis, in a **guest profile** (no other extension) |
| **Cache** | disabled (first visit); a second run with the cache on is a separate measure, labelled |
| **Viewport** | 360 × 800 (phone) for Lighthouse and the devtools; the terminal measure uses its own default, kept as is |
| **Network** | no throttling for the EcoIndex (it does not use time); **Slow 4G** for the load times and Lighthouse |
| **Pages** | `/`, `/` + search `lake`, `/trails/1`, `/about` |
| **Journeys** | 1. home → search `lake` → first trail → scroll to the end · 2. home → About → open two FAQ items · 3. trail page → fill the review form → submit |
| **Repeats** | **3 runs**, keep the **median**; a change smaller than the spread of the 3 runs is noise |
| **Machine** | on mains power, nothing else heavy running, same machine before and after |
| **Reference tool** | `node scripts/measure-url.mjs` for the budget (scriptable, same in CI in workshop 6); the others to explain |

Run, from the training folder:

```bash
node scripts/measure-url.mjs http://localhost:3000/ http://localhost:3000/trails/1 http://localhost:3000/about --top 5
```

three times, and keep the median of each value.

## The baseline

Indicative, instructor's machine, median of 3 runs, cache disabled.

| Page | Requests | Transferred | Resources (decoded) | DOM | EcoIndex | Grade | Requests while idle (1 min) |
|---|---|---|---|---|---|---|---|
| Home | ≈ 30 | ≈ 6–8 MB | ≈ 9 MB | ≈ 2,000+ | ≈ 20–30 | **E–F** | 6 (`/api/trails` every 10 s) |
| Search `lake` | same as home | + 0 (filtered client-side) | | ≈ 2,000+ | ≈ 20–30 | **E–F** | 6 |
| Trail page | ≈ 40–60 | ≈ 4–6 MB | ≈ 8 MB | ≈ 1,000 | ≈ 20–35 | **E–F** | depends on the video embed |
| About | ≈ 15–20 | ≈ 2–3 MB | ≈ 3 MB | ≈ 300 | ≈ 50–60 | **C–D** | 0 |

Read in the Network panel (home, cache disabled):

- the **five heaviest**: the trail photos (PNG, 1600 px, ~1 MB each) shown at
  ~300 px; the hero PNG; `GET /api/trails` (**every trail, every column**,
  long descriptions included: ≈ 1–2 MB of JSON, uncompressed); the JS bundle
  (vue + moment with all its locales + all of lodash); the web fonts;
- *transferred* ≈ *resources* for the JSON and the JS: **no compression** —
  on a compressed text file, *transferred* would be 4 to 10 times smaller;
- left alone, the page calls `/api/trails` **every 10 s**: the 1–2 MB again,
  forever, on every open tab.

Trail page: the OpenStreetMap iframe and the video iframe load **before any
click**, with their own scripts, fonts and tiles; the video **autoplays**. A
large share of the requests are third parties the team does not control.

About: a static text and an FAQ, but it downloads the same JS bundle as the
rest, the fonts, and renders client-side: a blank page until the JS runs.

### Load times, Slow 4G, phone viewport

| Page | Lighthouse Perf. (mobile) | LCP | Total byte weight |
|---|---|---|---|
| Home | ≈ 20–40 | ≈ 10–20 s | ≈ 7 MB |
| Trail page | ≈ 20–40 | ≈ 10–20 s | ≈ 5 MB |
| About | ≈ 50–70 | ≈ 4–6 s | ≈ 2–3 MB |

Indicative too. The photo of the trail page: ≈ 1 MB downloaded for an image
displayed ~360 px wide.

### Journeys

| Journey | Sum of pages (terminal) | GreenFrame (optional) |
|---|---|---|
| 1. Search and open a trail | home + trail ≈ 10–14 MB, ≈ 70–90 requests | ≈ … mWh, ≈ … g CO₂e per run: write your own; screen and CPU dominate, network second |
| 2. About | home + About: the About adds little, it reuses the cached bundle in a real visit | — |
| 3. Post a review | trail + 1 POST: the POST is a few hundred bytes; the cost is the trail page around it | — |

The GreenFrame cells are left for you on purpose: its figures depend on
Docker, the CPU and the version, and a number copied from someone else's
machine means nothing.

## The tools compared

| Tool | Measures | Estimates | Cannot see |
|---|---|---|---|
| **Devtools Network** | requests, transferred and decoded sizes, timings, what loads while idle | — | CPU, energy, the server, anything after the response |
| **Lighthouse** | load and rendering metrics on an emulated phone | a score built for **speed**, not sobriety | idle requests, server cost; a fast page can be heavy |
| **GreenIT-Analysis** | DOM, requests, size in the browser you use | EcoIndex, GHG and water from those three | the server, the CPU, the journey (one page at a time); your extensions bias it |
| **measure-url** (EcoIndex CLI) | DOM, requests, size, idle requests, heaviest files — scripted | EcoIndex, GHG, water (same model) | as above; sizes counted as the server sends them |
| **GreenFrame** | CPU, memory, network, screen time of a **scripted journey**; server and DB if containerised | energy then CO₂e with its model | manufacturing of the devices, real users' devices and networks, real traffic |

What none of them sees: **how often** each page is used (multiply by traffic),
the **manufacturing** of the devices the app makes obsolete, the **hosting**
(PUE, energy mix, idle preprod), the **data kept** (access logs growing
forever). Those come from the RGESN map of workshop 1, not from a score.

Why the EcoIndex moves between runs: the video and map iframes and the
polling depend on timing; the DOM count does not move, the size and the
requests do. Why GreenIT-Analysis and the CLI disagree a little: a different
scroll and wait, the extension's own browser, other extensions installed.

## The budgets

Two levels, per the RGESN criterion 6.1. The limits come from: the support of
a 5-year-old mid-range phone on a poor 4G (criterion 2.1, workshop 1), the
usual target of a frugal content page (grade A, under 300 kB), and
a margin for the map and the video **once asked for** (they are not counted:
they load on click after workshop 3).

`budget-home.json`

```json
{ "maxDom": 800, "maxRequests": 20, "maxSizeKb": 500, "minGrade": "B" }
```

`budget-trail.json`

```json
{ "maxDom": 600, "maxRequests": 20, "maxSizeKb": 400, "minGrade": "B" }
```

`budget-about.json` — a static text page: the strictest

```json
{ "maxDom": 300, "maxRequests": 8, "maxSizeKb": 150, "minGrade": "A" }
```

Journey 1 — *search and open a trail*: **≤ 800 kB and ≤ 35 requests** for the
whole journey, cache disabled, first visit. Less than the sum of the two page budgets
(900 kB, 40 requests), on purpose: the bundle is shared, and a second page should not pay
it again. Not expressible as one `budget.json` (it is one page at a time):
checked by summing the two measures, and by GreenFrame if you run it.

On the baseline:

```text
node scripts/measure-url.mjs http://localhost:3000/about --budget budget-about.json

  Budget budget-about.json
    KO  DOM … elements ≤ 300        (if the FAQ renders every answer)
    KO  requests … ≤ 8              (+…)
    KO  size … kB ≤ 150 kB          (+…)
    KO  EcoIndex … at least A       (+… grade(s))
```

Exit code 1: the budget fails, and every workshop from 3 to 6 brings one line
closer to `OK`. Workshop 6 runs the same check in CI.

## What to remember

- **Transferred ≠ decoded**: compression is invisible in the EcoIndex size,
  very visible on the network.
- **A score is three proxies**: a page can earn a good grade and still poll
  1 MB every 10 s — look at what happens when the page is left alone.
- **Lighthouse measures speed**: fixing the LCP with a preload can add bytes.
- **A baseline without a protocol is an anecdote**: you will need the same
  pages, the same conditions and the same repeats in workshop 7.
