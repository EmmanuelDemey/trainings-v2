# TP 4 — A sober back end: the solution

> `/api/trails` from 1.65 MB, 2,002 SQL queries and 3.2 s to 1 kB, 2 queries and 19 ms. The home page from 1.8 MB to 75 kB, grade B to A — every feature kept, the search now runs on the server.

## What changed, and why

| # | Finding | Where | Fix | Why |
|---|---|---|---|---|
| 1 | `/api/trails` sends the 2,000 trails, every column, the long description included | `server/app.ts` | `limit` (default 20, max 100) + `offset`, answer `{ items, total }`; `description` and `video_id` left out unless `fields=` asks for them | The home page shows 12 cards. It downloaded 2,000 descriptions it never displays. |
| 2 | The browser filters, sorts and paginates | `server/app.ts`, `HomePage.vue` | `q`, `region`, `difficulty`, `sort` in SQL (`?` parameters, columns and sorts from a whitelist) | The server holds the data and its index; the phone receives only the page it shows. |
| 3 | "Near me" downloads the whole catalogue to keep the 12 nearest | `server/app.ts`, `NearMePage.vue` | `near=<lat>,<lon>` sorts nearest first, `limit=12` | Same as 1, for a different page. |
| 4 | N+1: one `AVG`/`COUNT` query per trail | `server/app.ts` | One `LEFT JOIN reviews … GROUP BY t.id … LIMIT ? OFFSET ?`, the total from `COUNT(*) OVER ()` in the same query | 2,002 queries per request (2,000 stats, the list, the log insert) become 2. |
| 5 | No index on `reviews.trail_id` | `server/db.ts` | `CREATE INDEX reviews_by_trail ON reviews (trail_id, created_at)`, and `access_logs (created_at)` for the purge | `SCAN reviews` + `USE TEMP B-TREE FOR ORDER BY` becomes `SEARCH reviews USING INDEX reviews_by_trail (trail_id=?)`: no full scan, no sort. |
| 6 | No HTTP compression | `server/app.ts` | `@fastify/compress`, brotli then gzip, over 1 kB | JSON compresses 4 to 8×: a page of 12 trails is 2.5 kB plain, 0.7 kB in brotli. |
| 7 | No `Cache-Control` | `server/app.ts` | `/api/regions`: `max-age=86400`; list: `max-age=300`; hashed assets: `max-age=31536000, immutable`; photos: 7 days | A repeat visit re-downloads nothing that has not changed. |
| 8 | No `ETag` | `server/app.ts` | Trail detail: `ETag` = SHA-1 of the JSON, `Cache-Control: no-cache`, **304** without a body on `If-None-Match` | The browser revalidates; the body travels only when a review was added. |
| 9 | `access_logs` grows forever | `server/retention.ts`, `server/app.ts` | `purgeAccessLogs(store, now, retentionDays)`, run on `onReady` then every 24 h (`unref()`ed timer, cleared on close); `buildApp({ retentionDays = 90, now })` | Data nobody reads is still stored, backed up and replicated. 36,500 rows become 8,294. |
| 10 | The front end expects an array | `web/src/api.ts`, `HomePage.vue`, `NearMePage.vue` | `fetchTrails(search)` builds the query string; home asks 12 at a time, **"Show more trails"** asks `offset = shown`; regions from `/api/regions`; `description`/`video_id` moved to `TrailDetail` | The front end follows the API. |

`tests/web/home.test.ts` and `tests/web/fixtures.ts` follow the new API shape
(`{ items, total }`, no description in a summary); the 03 specs they carried
(one fetch in a minute, the hero) are unchanged.

## The measures

Production build, `npm start`, same machine (laptop, Node 24). API: `curl`
and 20 sequential `fetch`es (median). Pages: Chromium through Playwright, cache
disabled, page scrolled then left 3 s alone — the EcoIndex protocol of
`scripts/lib/page.mjs` (`node ../../scripts/measure-url.mjs <url> --top 3`).

### The API

| | Before | After |
|---|---|---|
| `/api/trails` (the home page request), plain | 1,692,668 B | 2,483 B (`limit=12`) |
| same, `Accept-Encoding: gzip, br` | 1,692,668 B (not compressed) | 686 B (brotli) |
| `/api/trails` time, median | 3,222 ms | 19 ms (`limit=12&sort=rating`), 2 ms with `q` + `region` |
| SQL queries for one list request | 2,002 | 2 |
| Plan of "reviews of a trail" | `SCAN reviews` + temp B-tree | `SEARCH reviews USING INDEX reviews_by_trail` |
| `/api/trails/5`, median | 3.8 ms | 1.6 ms, or a 304 without body |
| `access_logs` rows after start | 36,500 | 8,294 (90 days) |

### The pages

| Page | | DOM | Requests | Transferred | EcoIndex |
|---|---|---|---|---|---|
| Home `/` | before | 188 | 11 | 1,791 kB | 79.0 — **B** |
| | after | 188 | 12 | 75 kB | 87.3 — **A** |
| Trail `/trails/5` | before | 207 | 6 | 119 kB | 87.2 — **A** |
| | after | 207 | 6 | 52 kB | 87.6 — **A** |

**Read them critically.**

- The home page lost 96 % of its weight and one request more: `/api/regions`,
  which the browser used to compute from the 2,000 trails. It is 100 bytes and
  cached a day.
- The trail page did not change its code, yet it went from 119 kB to 52 kB:
  that is compression alone, on the JavaScript bundle (102 → 40 kB) as much as
  on the JSON. One plugin, every response.
- The time of the list endpoint drops from 3.2 s to 19 ms; it is still
  dominated by the `GROUP BY` over the 40,000 reviews when the list is sorted by
  rating. Filtered (`q`, `region`), 2 ms. The next step would be to store the
  rating and the review count on the trail, updated when a review is posted:
  write once, read many.
- EcoIndex does not see the server. 2,000 SQL queries less per visit, or a
  table four times smaller, change nothing to the grade: measure the back end
  with its own tools (query counter, `EXPLAIN QUERY PLAN`, response time, CPU),
  and with GreenFrame when the whole stack must be seen.

## Going further

- **Batch and schedule**: the purge, the image variants, the rating
  recomputation all fit a nightly batch, at an hour when the grid is
  low-carbon (Electricity Maps gives the forecast). Nothing of it belongs to the
  request path.
- **Hosting region**: the same server in a region at 50 gCO₂e/kWh instead of
  400 emits up to 8 times less in use; its manufacturing does not change.
- **Idle environments**: a staging used 40 h a week and running 168 h wastes
  three quarters of its compute; scale to zero or a scheduled stop.
- **The LLM summary of reviews**: computed on each view, it costs one
  generation per visit; on each new review, one per review; nightly, one per
  trail that changed. The sober option is the last one — or none, if walkers
  read the three latest reviews anyway.

## Checking

```bash
npm test            # every spec green
npm run typecheck
npm run build
```
