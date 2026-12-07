# TP 7 — Compliance: a sample on Trailhead after workshops 3 to 6

> The expected outcome of workshop 7: the RGESN grid of Trailhead filled with evidence, the re-measure against the baseline of workshop 2, an honest reading, an effort/impact plan, and a draft eco-design statement.

Files:

- `rgesn-grid.csv` — the grid, 37 criteria, every line with its evidence;
- `eco-design-statement.md` — the draft statement (technical part).

**The numbers are indicative, measured on the instructor's machine; yours
will differ.** Values written `≈` are rounded on purpose. What must match is
the shape: which pages gained most, which criteria stay open.

## The grid in short

| | Count |
|---|---|
| Criteria assessed | 37 |
| Not applicable | 7 (no notification, no audio, no document, no blockchain, no AI) |
| Applicable | 30 |
| **Compliant** | **20** |
| Non-compliant | 10 |
| Score (compliant / applicable) | **≈ 67 %** |

Baseline (workshop 1, first guess): 2 of 30 likely met (2.5, 4.2).

What makes a line *compliant* here is a checkable evidence, preferably
automated: a spec of workshops 3 to 5 (`npm test`), the bundle budget and the
EcoIndex threshold of workshop 6 (`npm run budget`, `eco-budget.yml`), the
creedengo lint at zero. Those lines **stay** compliant: a regression breaks
the build.

Lines kept *non-compliant* although work was done — strictness on purpose:

- **1.6** — the logs are purged, but still collect more than needed;
- **2.1 / 2.2** — devices listed, never tested on a real old one: emulation is
  not evidence of support;
- **3.1** — the About page is still client-rendered;
- **5.3** — the video loads on demand, but then at the platform's default
  definition;
- **7.1** — client cache yes, server cache no.

## The re-measure

Same protocol as workshop 2: production build, cache disabled, 3 runs, median,
`node scripts/measure-url.mjs` as the reference. Baseline on port 3001
(`workshops/03_frontend`), after on port 3000 (`solutions/06_ci`).

Indicative, instructor's machine.

| Page | Baseline | After | Budget | Met? |
|---|---|---|---|---|
| Home — size | ≈ 6–8 MB | ≈ 200–400 kB | 500 kB | yes |
| Home — requests | ≈ 30 | ≈ 10–15 | 20 | yes |
| Home — DOM | ≈ 2,000+ | ≈ 400–600 | 800 | yes |
| Home — EcoIndex | ≈ E–F | ≈ A–B | B | yes |
| Home — idle requests (1 min) | 6 | 0 | — | yes |
| Trail — size | ≈ 4–6 MB | ≈ 150–300 kB | 400 kB | yes |
| Trail — requests | ≈ 40–60 | ≈ 10–15 | 20 | yes |
| Trail — EcoIndex | ≈ E–F | ≈ A–B | B | yes |
| About — size | ≈ 2–3 MB | ≈ 100–200 kB | 150 kB | **borderline** |
| About — EcoIndex | ≈ C–D | ≈ A–B | A | **not always** |
| Journey 1 — size | ≈ 10–14 MB | ≈ 400–600 kB | 800 kB | yes |

Spread of the 3 runs, after: a few kB and ±1 request (the polling and the
third-party iframes, which made the baseline noisy, are gone). Every gain
above is far larger than the spread.

What the page tools do not show, checked separately:

| Check | Baseline | After | How |
|---|---|---|---|
| SQL queries per list page | 1 + 1 per trail (≈ 2,000) | ≤ 2 | query counter, spec of workshop 04 |
| `GET /api/trails` body | all trails, all columns, uncompressed ≈ 1–2 MB | 20 items, no description, compressed ≈ a few kB | `curl -H 'Accept-Encoding: gzip'`, spec of workshop 04 |
| Second visit of a trail | full response | `304`, no body | ETag spec of workshop 04 |
| `access_logs` rows | grows forever (≈ 1 year of history) | only the retention period | `purgeAccessLogs` spec of workshop 04 |
| Trail page offline | blank | opens after one visit | service worker, workshop 05 |
| Review posted offline | lost | queued, sent in one batch POST | spec of workshop 05 |

## The honest reading

**What improved** — the transfer of the key journey, by more than an order of
magnitude (images, fonts, polling, third parties on click, compression,
pagination); the server work per list page (N+1 gone, index on
`reviews.trail_id`); the data kept; the battery cost of "Near me"
(one position, low accuracy). All of it measured with the same protocol, all
of it guarded by a test or a budget.

**What did not improve, or got worse**

- **About** still downloads the JS bundle and renders client-side: just at its
  budget, sometimes over. Prerendering it is the next step.
- The service worker and the manifest add **requests on the first visit** —
  paid once, recovered on every later visit, but the first-visit measure of
  the protocol only sees the cost.
- The map and the video, **once clicked**, weigh what they weighed before:
  the protocol does not click, so it does not see them. Users who want the map
  still pay for it.
- **Hosting** has not moved: same VM, same region, preprod still on.

**What the tools cannot see**

- the **manufacturing** of the devices, the largest share of the footprint:
  only indirectly, through 2.1 / 2.2 — not tested on a real old phone yet;
- the **traffic**: an EcoIndex is per page view; the footprint of the service
  is per page view × views, plus the server running 24/7 whatever the traffic;
- the **hosting** (PUE, energy mix, idle preprod);
- the **rebound**: a faster Trailhead may be used more. For a service whose
  unit is "one trail consulted", more consultations at a lower cost each is
  the intended outcome — but say it, do not hide it.

No percentage of CO₂ "saved" is claimed: the EcoIndex is an indicator of a
page, its GHG figure a model, and the service's footprint is mostly outside
what was measured.

## The plan

Sorted by impact, then effort. Owner, deadline, and the check that closes it.

| # | Criterion | Action | Effort | Impact | Owner | Done when |
|---|---|---|---|---|---|---|
| 1 | 2.1, 2.2 | Test the 3 journeys on a real 5-year-old Android, each release | M | high | dev | a test report per release, linked in the release notes |
| 2 | 3.7 | Switch preprod off nights and weekends | S | medium | ops | scheduler in the infra repo; preprod hours per week |
| 3 | 8.6 | Check the region's carbon intensity; move closer to users on a low-carbon grid | M | medium | ops | region documented in the statement with its gCO₂e/kWh |
| 4 | 8.1 | Ask the provider for PUE and energy data; compare one alternative | M | medium | ops + purchasing | figures in the statement, or "not provided" |
| 5 | 1.6 | Log route + status + day only, drop query strings | M | medium | dev | test on the log row; retention documented |
| 6 | 3.1 | Prerender About as static HTML | M | low | dev | About budget met on every run |
| 7 | 5.3 | Lower default video quality, or a link instead of an embed | S | low | dev + content | embed parameters in the facade |
| 8 | 7.1 | Measure the hit rate, then decide on a server cache | M | low | dev | a decision written, with its measure |
| 9 | 3.2 | Measure the real load; size down or scale to zero | L | medium | ops | sizing documented against the measured load |

Not planned: none of the open criteria is low impact / high effort enough to
drop — 3.2 is the closest, kept last.

## The statement

See `eco-design-statement.md`: scope, functional unit, protocol, results,
plan, and placeholders for what the organisation must fill (strategy,
governance, person in charge).
