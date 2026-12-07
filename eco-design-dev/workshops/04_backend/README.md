# TP 4 — A sober back end

> Take `/api/trails` from 1.6 MB, 2,002 SQL queries and 3 seconds to a few kilobytes, 2 queries and a few milliseconds: pagination, field selection, one JOIN instead of an N+1, an index, HTTP compression and cache, and a log table that stops growing forever.

**Duration**: 2 h 30 (15 min to measure, 2 h of fixes, 15 min to measure again) · **Chapter**: 4 — Back end

## Goal

After workshop 3, the Trailhead front end is light. What is left on the home
page is the **API**: `GET /api/trails` sends all 2,000 trails with all their
columns — the long description too — and the browser filters and paginates
them. To compute the rating of each trail, the server runs **one SQL query per
trail**. Nothing is compressed, nothing is cached, and every request is written
to an `access_logs` table that is never purged.

Fix the **back end**, then adapt the home page to the new API: the browser now
asks for **one page** of results, and the search runs on the server.

## Setup

```bash
cd workshops/04_backend
npm install
npm run build && npm start        # http://localhost:3000
```

While you work, run the API and Vite side by side, with hot reload:

```bash
npm run dev:server                # the API, on :3000
npm run dev:web                   # the front end, on :5173, /api proxied to :3000
```

The code to change is in `server/` (`app.ts`, `db.ts`, `retention.ts`), then in
`web/src/api.ts`, `web/src/pages/HomePage.vue` and
`web/src/pages/NearMePage.vue`. The specs are in `tests/server/backend.test.ts`
and `tests/web/home.test.ts`.

## Steps

### 1. Measure the API

With the app running (`npm run build && npm start`):

```bash
curl -s -o /dev/null -w '%{size_download} bytes in %{time_total} s\n' http://localhost:3000/api/trails
curl -s -o /dev/null -H 'Accept-Encoding: gzip, br' -w '%{size_download} bytes\n' http://localhost:3000/api/trails
curl -sI http://localhost:3000/api/regions
```

Then open http://localhost:3000/ in the devtools, **Network** panel, **Disable
cache** ticked: how much of the page is `/api/trails`? Click the request: look
at **Response Headers** (`content-encoding`? `cache-control`? `etag`?) and at
**Timing** (*Waiting for server response*).

Count the SQL queries. `createDb()` returns a counter, `queries()`:

```ts
const store = createDb();
const app = buildApp({ db: store, webRoot: '/nonexistent' });
store.resetQueries();
await app.inject('/api/trails');
console.log(store.queries());
```

Keep these numbers — size, time, queries: they are your **baseline**.

### 2. Pagination and field selection — `server/app.ts`

`GET /api/trails` must answer `{ items, total }`:

- `limit` (default **20**, never more than **100**) and `offset`;
- `total`: the number of trails that match, not the number in the page;
- no `description` (nor `video_id`) in the items: the list does not show them.
  `?fields=id,name,description` returns exactly the fields asked for;
- the filters run **in SQL**: `q` (in the name), `region`, `difficulty`, and a
  `sort` (`rating`, `name`, `length_km`);
- `near=<lat>,<lon>` sorts the trails nearest first: the "Near me" page will
  stop downloading the whole catalogue to keep 12 of them.

Never build SQL from what the user sends: values go through `?` parameters,
and the column and sort names come from a list you own.

### 3. From N+1 to one query — `server/app.ts`

Each trail of the list gets its rating with its own query
(`statsOf(trail.id)`): 2,000 trails, 2,001 queries. Replace them with **one**
`LEFT JOIN reviews … GROUP BY t.id` that computes `ROUND(AVG(r.rating), 1)` and
`COUNT(r.id)`, filtered, sorted and cut with `LIMIT ? OFFSET ?`. The total
can come from a second `COUNT(*)` query, or from `COUNT(*) OVER ()` in the
same one. The spec: **at most 2 queries** for a list page.

### 4. An index — `server/db.ts`

In a SQLite shell, or with `store.db.prepare(...).all()`:

```sql
EXPLAIN QUERY PLAN SELECT * FROM reviews WHERE trail_id = 7 ORDER BY created_at DESC;
```

`SCAN reviews` means: read the 40,000 reviews to find the 20 of this trail,
then sort them. Add an index to the schema, on `reviews (trail_id, created_at)`,
and run the plan again: `SEARCH reviews USING INDEX …`. The same goes for
`access_logs (created_at)`, which step 6 will search by date.

### 5. HTTP: compression, cache, ETag — `server/app.ts`

1. **Compression**: register `@fastify/compress` (already in `package.json`),
   before the routes and before `@fastify/static`. Answers over 1 kB are sent
   with brotli or gzip when the client's `Accept-Encoding` allows it.
2. **Cache-Control**: the regions change once in a blue moon:
   `public, max-age=86400`. The built assets have a hash in their name:
   `max-age=31536000, immutable` (`setHeaders` of `@fastify/static`).
3. **ETag**: give the trail detail an `ETag` (a hash of the JSON), and answer
   **304 Not Modified**, without a body, when the request's `If-None-Match` is
   the same. Adding a review changes the JSON, so the ETag.

Look again at the response headers in the devtools, and compare *Size* and
*Transferred* on a reload.

### 6. Retention — `server/retention.ts`, `server/app.ts`

`access_logs` grows by one row per request, forever: 36,500 rows a year of
which nobody reads more than the last weeks.

1. Write `purgeAccessLogs(store, now, retentionDays)`: delete the rows older
   than `retentionDays` days before `now`, keep the others, return the number
   of rows deleted.
2. Run it in the server: once when it starts (Fastify's `onReady` hook) and
   then once a day (`setInterval`, `unref()`ed, cleared on `onClose`).
   `buildApp` takes two new options, `retentionDays` (default 90) and `now`
   (default `Date.now`), so the test can pin the date.

How many log rows are left after the server starts?

### 7. Adapt the front end — `web/src/api.ts`, `web/src/pages/HomePage.vue`, `web/src/pages/NearMePage.vue`

1. `fetchTrails(search)` sends `q`, `region`, `difficulty`, `sort`, `limit`,
   `offset` (and `near`) as query parameters and returns `{ items, total }`.
   `description` and `video_id` move from `TrailSummary` to `TrailDetail`
   (and, in `tests/web/fixtures.ts`, from `lakeTrail` to `lakeTrailDetail`).
2. The home page asks for **12** trails, shows `total`, and **"Show more
   trails"** asks for the next page (`offset` = the number already shown). A
   change of search, region, difficulty or sort asks the server again from
   offset 0. The regions come from `/api/regions`.
3. "Near me" asks for `near=<lat>,<lon>&limit=12`, instead of the 2,000 trails.

### 8. Measure again

Same commands as in step 1. Fill in:

| | Before | After |
|---|---|---|
| `/api/trails` size (plain · compressed) | | |
| `/api/trails` time (ms) | | |
| SQL queries for one list request | | |
| Home page: requests · transferred · EcoIndex | | |
| `access_logs` rows after start | | |

## Checking your work

```bash
npm test
```

On the starter, the specs of `tests/server/backend.test.ts` and four of
`tests/web/home.test.ts` are red: that is the to-do list. You are done when
every test is green and `npm run typecheck` still passes. The specs check the
pagination (`limit`, `offset`, maximum 100, `{ items, total }`), that the
description is left out unless `fields` asks for it, the `q`, `region` and
`near` parameters, at most 2 SQL queries per list page, that the reviews of a
trail are found **through an index**, brotli and gzip, `Cache-Control` on the
regions, the `ETag` and the `304`, `purgeAccessLogs` and its run at start-up,
and that the home page asks the API for one page at a time.

## Going further

These are guided: no spec, a discussion with the group.

- **Batch and schedule the heavy jobs.** The purge runs once a day: at what
  hour? A job that can wait (purge, exports, thumbnails, statistics) can run
  when the servers are idle and the grid is low-carbon. List the Trailhead jobs
  that could move out of the request path (rating recomputation, image
  variants…), and sketch a queue that runs them in batches.
- **Carbon intensity of the hosting region.** On
  [Electricity Maps](https://app.electricitymaps.com/), compare the carbon
  intensity of the grid in France, Germany, Ireland, Poland and Virginia
  (us-east-1). For the same server, how much does the choice of region change
  the emissions of its use? What does it not change (manufacturing)?
- **Shut down idle environments.** Trailhead has a staging and two review
  apps running 24/7, used 40 h a week. How much compute is that? What would
  turn them off at night and at weekends (scale to zero, scheduled stop, TTL on
  review apps)?
- **An AI feature, costed before it is built.** The product team wants "a
  summary of the reviews written by an LLM" on each trail page. Estimate the
  cost: how many generations if it is computed on each view, on each new
  review, once a night? Which is the sober option, and is the feature needed
  at all? Tools: [EcoLogits](https://ecologits.ai/), [ML CO2 Impact](https://mlco2.github.io/impact/).

## Useful links

- [SQLite — EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html)
- [SQLite — query planner and indexes](https://www.sqlite.org/queryplanner.html)
- [@fastify/compress](https://github.com/fastify/fastify-compress)
- [MDN — HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- [MDN — ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)
- [Electricity Maps](https://app.electricitymaps.com/)
- [Green Software Foundation — carbon-aware computing](https://learn.greensoftware.foundation/carbon-awareness)
- [RGESN 2024 — Back-end and hosting criteria](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
