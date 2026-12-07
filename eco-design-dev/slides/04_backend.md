---
layout: cover
background: https://cover.sli.dev
---

# 04 - Back-end, data and infrastructure

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Configure** HTTP for sobriety: compression, client cache, validation, HTTP/2-3
- **Design** an API that sends only what is needed: pagination, fields, batching
- **Write** efficient queries: no N+1, the right indexes, `EXPLAIN`
- **Limit** the volume of data: retention, purge
- **Schedule** processing: async, batch, the right algorithm
- **Question** an AI feature, and **size** the infrastructure

---

# Trailhead — the back-end baseline

| Anti-pattern | Cost |
|---|---|
| `GET /api/trails` returns **all** trails, **all** columns | MBs of JSON per view, parsed by the phone |
| The front-end filters and paginates | all of it downloaded to show 20 |
| Rating and review count: **one query per trail** | N+1: ~2,000 queries per list |
| No index on `reviews.trail_id` | a full scan of ~40,000 rows, per query |
| No compression, no `Cache-Control`, no `ETag` | every byte, every time |
| Every request logged in `access_logs`, **never purged** | storage that only grows |

<style>
table { font-size: 0.8em; }
</style>

<!--
Each line is a test of workshop 04. The server-side cost is invisible to the EcoIndex: show the query counter of server/db.ts instead.
-->

---
layout: section
---

# HTTP

---

# Compression

- **gzip** everywhere, **Brotli** when the client accepts it
- Text only: HTML, CSS, JS, JSON, SVG — **not** images or videos, already compressed
- A **threshold**: compressing 200 bytes costs more than it saves
- Static assets: compress **once** at build time (`.br`, `.gz`), not per request

```ts
import compress from '@fastify/compress';

await app.register(compress, { threshold: 1024, encodings: ['br', 'gzip'] });
```

```text
GET /api/trails?limit=20   Accept-Encoding: br, gzip
200 OK                     Content-Encoding: br
```

<!--
JSON compresses very well: repeated keys. Test of workshop 04: a JSON response over 1 kB is compressed when Accept-Encoding allows it. Check the option names in the @fastify/compress README of the installed version.
-->

---

# The client cache

```http
Cache-Control: public, max-age=31536000, immutable
```

- **Fingerprinted** assets (`app.4f9c1a.js`): cached **a year**, never revalidated

```http
Cache-Control: public, max-age=86400
```

- Data that changes rarely — the list of **regions**: a day

```http
Cache-Control: no-cache
ETag: "trail-42-v7"
```

- Data that can change: **revalidate**, and answer **304** when unchanged

<br />

> The cheapest request is the one **never sent**. The second cheapest is a **304**.

<!--
no-cache does not mean "do not cache": it means "revalidate before use". no-store is the one that forbids caching.
-->

---

# ETag and 304

```ts
import { createHash } from 'node:crypto';

app.get('/api/trails/:id', async (request, reply) => {
  const trail = findTrail(db, Number(request.params.id));
  if (!trail) return reply.code(404).send();
  const etag = `"${createHash('sha1').update(JSON.stringify(trail)).digest('base64url')}"`;
  reply.header('ETag', etag).header('Cache-Control', 'no-cache');
  if (request.headers['if-none-match'] === etag) return reply.code(304).send();
  return trail;
});
```

```text
GET /api/trails/42   If-None-Match: "k3F9…"
304 Not Modified     (no body)
```

<!--
Hashing the body saves the network, not the query: an ETag from an updated_at column or a version saves the query too. @fastify/etag does the hashing for you. Test of workshop 04: an ETag header, then a 304 on If-None-Match.
-->

---

# HTTP/2, HTTP/3, redirects

- **HTTP/2**: many requests on **one** connection, compressed headers
- **HTTP/3** (QUIC): better on **lossy** mobile networks
- Usually handled by the **reverse proxy** or the CDN: turn it on there
- **Redirects**: each one is a full round trip — `http → https → www → /fr/`
  is three
- Link to the **final** URL; HSTS to skip the `http` hop

<br />

> HTTP/2 does not make requests **free**: fewer is still better.

<!--
Count the redirects of the home page of a well-known site with curl -IL: chains of 3-4 hops are common.
-->

---
layout: section
---

# API

---

# Pagination

<div style="display: flex; gap: 2em;">
<div>

### Before

```ts
app.get('/api/trails', async () => {
  return db.prepare('SELECT * FROM trails').all();
});
```

- ~2,000 trails, with their **long descriptions**
- The front-end keeps **20**

</div>
<div>

### After

```ts
app.get('/api/trails', async (request) => {
  const limit = Math.min(Number(request.query.limit ?? 20), 100);
  const offset = Number(request.query.offset ?? 0);
  const items = db
    .prepare('SELECT id, name, region, distance_km FROM trails ORDER BY name LIMIT ? OFFSET ?')
    .all(limit, offset);
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM trails').get();
  return { items, total };
});
```

</div>
</div>

<!--
A default AND a maximum: without the maximum, ?limit=100000 brings everything back. creedengo's limit-db-query-results and prefer-collections-with-pagination rules point at these (chapter 06). For deep pages, keyset pagination (WHERE name > ?) beats a large OFFSET.
-->

---

# Filter on the server

<div style="display: flex; gap: 2em;">
<div>

### Before — in the front-end

```ts
const all = await fetch('/api/trails').then((r) => r.json());
const shown = all
  .filter((t) => t.name.toLowerCase().includes(q))
  .slice(page * 20, page * 20 + 20);
```

</div>
<div>

### After — in SQL

```sql
SELECT id, name, region, distance_km
FROM trails
WHERE name LIKE '%' || :q || '%'
  AND (:region IS NULL OR region = :region)
ORDER BY name
LIMIT :limit OFFSET :offset;
```

</div>
</div>

<br />

> The database is **built** to filter. The phone is not.

<!--
Workshop 04 adds server-side q and region filters, and the solution adapts the front-end to the paginated API with server-side search.
-->

---

# Field selection

Send only the **columns** the screen needs.

```http
GET /api/trails?limit=20                               → id, name, region, distance_km
GET /api/trails?limit=20&fields=id,name,description    → with the description
```

```ts
const ALLOWED = new Set(['id', 'name', 'region', 'distance_km', 'description']);
const DEFAULT = ['id', 'name', 'region', 'distance_km'];

export function selectFields(raw: string | undefined): string[] {
  const asked = raw?.split(',').filter((field) => ALLOWED.has(field)) ?? [];
  return asked.length > 0 ? asked : DEFAULT;
}
```

- An **allow-list**: never interpolate a column name from the query string
- GraphQL does it by design — and makes **over-fetching** a client choice

<!--
The long description is most of the bytes of a trail row: leaving it out of the list is the biggest gain of the API after pagination. Test of workshop 04: items without description unless fields= asks for it.
-->

---

# Batching and server cache

<div style="display: flex; gap: 2em;">
<div>

### Batch the calls

- One **endpoint** for what a screen needs, rather than ten
- A **batch** endpoint for writes: `POST /api/reviews/batch` (chapter 05)
- `Promise.all` on the client is **not** batching: still N requests

</div>
<div>

### Cache on the server

- Results that are **expensive** and **shared**: the regions, the top trails
- In memory, Redis, or the reverse proxy
- A **TTL** and an **invalidation** rule — or do not cache

</div>
</div>

<br />

> A cache without invalidation is a **bug** waiting. A cache never hit is **memory** wasted.

<!--
Measure the hit rate of every cache: a cache with a 2 % hit rate costs memory for nothing.
-->

---
layout: section
---

# Data

---

# The N+1 query

<div style="display: flex; gap: 2em;">
<div>

### Before

```ts
const trails = db.prepare(
  'SELECT id, name FROM trails LIMIT 20'
).all();

for (const trail of trails) {
  const stats = db.prepare(
    `SELECT AVG(rating) AS rating, COUNT(*) AS reviews
     FROM reviews WHERE trail_id = ?`
  ).get(trail.id);
  Object.assign(trail, stats);
}
```

- **1 + N** queries — 21 here, 2,001 for the full list

</div>
<div>

### After

```sql
SELECT t.id, t.name,
       AVG(r.rating) AS rating,
       COUNT(r.id)   AS reviews
FROM trails t
LEFT JOIN reviews r ON r.trail_id = t.id
GROUP BY t.id
ORDER BY t.name
LIMIT 20 OFFSET 0;
```

- **1** query — 2 with the `COUNT` of the total

</div>
</div>

<!--
ORMs hide N+1 behind lazy relations: an innocent `trail.reviews.length` in a loop. Test of workshop 04: at most 2 SQL queries for a list page, counted by the query counter of server/db.ts.
-->

---

# Prove it with a test

```ts
import { test, expect } from 'vitest';
import { buildApp } from '../../server/app.ts';
import { createDb } from '../../server/db.ts';

test('a list page runs at most two SQL queries', async () => {
  const store = createDb();
  const app = buildApp({ db: store });
  store.resetQueries();

  await app.inject('/api/trails?limit=50');

  expect(store.queries()).toBeLessThanOrEqual(2);
});
```

- A **behaviour** the user does not see — and a **regression** the CI catches

<!--
The exact API of createDb and buildApp is the one of the workshop starter: check it there. The point: performance and sobriety can be tested like any other behaviour.
-->

---

# Indexes

```sql
EXPLAIN QUERY PLAN
SELECT AVG(rating), COUNT(*) FROM reviews WHERE trail_id = 42;
```

<div style="display: flex; gap: 2em;">
<div>

### Before

```text
SCAN reviews
```

- Reads **all** ~40,000 rows

</div>
<div>

### After

```sql
CREATE INDEX idx_reviews_trail_id ON reviews(trail_id);
```

```text
SEARCH reviews USING INDEX idx_reviews_trail_id (trail_id=?)
```

- Reads the **~20** rows of the trail

</div>
</div>

<!--
SQLite prints SCAN / SEARCH; PostgreSQL's EXPLAIN (ANALYZE) prints Seq Scan / Index Scan with timings. Test of workshop 04: EXPLAIN QUERY PLAN of reviews-by-trail uses an index. Indexes are not free either: each one costs storage and slows writes — index what is queried.
-->

---

# Efficient queries

- **Select** the columns, never `SELECT *` in production code
- **Filter** and **aggregate** in the database, not in the application
- **Limit** the results — always a `LIMIT`, or a `WHERE` on a key
- **Index** the columns of `WHERE`, `JOIN`, `ORDER BY` — and check with `EXPLAIN`
- **Prepare** statements once, reuse them
- Watch the **slow query log**, and the **count** of queries per request

<br />

> The database is often the biggest consumer of the back-end — and the most
> **predictable** one to optimise.

<!--
pg_stat_statements on PostgreSQL gives the queries that cost the most in total: often a cheap query run millions of times, not the slow one.
-->

---

# Volume and retention

- Data **kept** is data **stored**, **replicated**, **backed up** — forever
- Logs, events, sessions, old versions: a **retention period** for each
- Required anyway for **personal** data (GDPR)
- **Archive** cold data to cheaper, slower storage — or delete it
- **Aggregate**: keep daily counts, drop the raw rows

<br />

| Data | Trailhead baseline | Target |
|---|---|---|
| `access_logs` | every request, never purged, ~1 year | **30 days**, then daily aggregates |

<style>
table { font-size: 0.8em; }
</style>

<!--
Ask the room: how long are the logs of your project kept? Who decided? Usually nobody: the default of the tool.
-->

---

# A purge, tested

```ts
import type { Db } from './db.ts';

const DAY = 24 * 60 * 60 * 1000;

export function purgeAccessLogs(store: Db, now: number, retentionDays: number): number {
  const limit = new Date(now - retentionDays * DAY).toISOString();
  return Number(store.run('DELETE FROM access_logs WHERE created_at < ?', limit).changes);
}
```

```ts
it('keeps the recent logs', () => {
  const db = createDb({ trails: 5, reviews: 10, logDays: 60, logsPerDay: 4 });
  const recent = logsSince(db, SEED_NOW - 30 * DAY).count;

  purgeAccessLogs(db, SEED_NOW, 30);

  expect(allLogs(db)).toBe(recent);
});
```

<!--
`now` as a parameter: testable without fake timers. Run it as a scheduled job, at night, in batches if the table is huge. The column name follows the workshop's schema: check it in server/db.ts.
-->

---
layout: section
---

# Processing

---

# Async, batch, scheduling

- **Async**: do not block a request for work the user does not wait for —
  e-mails, thumbnails, exports: a **queue**
- **Batch**: one job for 10,000 items beats 10,000 jobs — fewer starts,
  fewer connections
- **Schedule**: run heavy jobs when the grid is **low-carbon** and the
  servers **idle** — the night, the weekend
- **Do not** compute what nobody reads: a daily report nobody opens

<br />

> **Carbon-aware** scheduling: shift deferrable work in **time** and **space**
> to where the electricity is cleaner.

<!--
The Green Software Foundation's Carbon Aware SDK and the APIs of Electricity Maps or WattTime give the carbon intensity of a grid. Workshop 04 "going further": a batch job, and the carbon intensity of the hosting region.
-->

---

# Algorithms and data structures

<div style="display: flex; gap: 2em;">
<div>

### Before — O(n × m)

```ts
for (const trail of trails) {
  trail.region = regions.find(
    (region) => region.id === trail.regionId
  );
}
```

</div>
<div>

### After — O(n + m)

```ts
const byId = new Map(regions.map((r) => [r.id, r]));
for (const trail of trails) {
  trail.region = byId.get(trail.regionId);
}
```

</div>
</div>

- The right **structure**: `Map`/`Set` for lookups, not `Array.find` in a loop
- **Stream** big files instead of loading them in memory
- **Memoise** pure computations called again and again

<!--
The CPU saved per call is tiny; multiplied by millions of calls it is a server. The same reasoning applies in the browser, on the device of the user.
-->

---

# AI: justify, size, measure

1. **Is there a need?** Who asked, and what do they do today?
2. **Does it need AI?** A rule, a search, a SQL query, a full-text index?
3. **Does it need *generative* AI?** A classifier, a small model?
4. **Which model?** The smallest that is good enough
5. **How often?** Precomputed once, cached, or at every request?
6. **Measured?** Energy, carbon — per request, per month

<br />

> Trailhead's "suggest similar trails" is a **SQL query** on region and
> distance — not a large model.

<!--
These are the questions of the AFNOR Spec 2314 (frugal AI), the base of the Algorithms family of the RGESN 2024. Training happens once, inference at every request: the inference is the part the team controls. Tools: CodeCarbon (Python), EcoLogits (AI APIs).
-->

---
layout: section
---

# Infrastructure

---

# Sizing and environments

- **Right-size**: a server at 5 % CPU is mostly **embodied carbon** waiting
- **Containers** and shared platforms: higher utilisation, fewer machines
- **Autoscaling** down, not only up — and **scale to zero** for low traffic
- **Shut down** idle environments: review apps, staging, demos at night and
  at the weekend
- **Decommission**: the old version, the forgotten PoC, the unused bucket

<br />

> A non-production environment used 40 hours a week is **idle** most of the
> time.

<!--
40 hours out of 168 is less than a quarter of the week. A scheduled shutdown of staging is one of the cheapest actions with a visible effect on the bill — which is a good argument too.
-->

---

# Region and host

- The **carbon intensity** of electricity varies a lot from one country to
  another: low where it is mostly nuclear or renewable, high where it is coal
- The host's **PUE** — total energy ÷ IT energy — and its **water** use
- The **lifespan** of its servers, its **refurbishment** policy
- **Close** to the users: fewer network hops — but carbon intensity first
  for batch work

<br />

> The **I** of the SCI formula: same code, same servers, a different region,
> a different footprint.

<!--
Electricity Maps gives live and historical carbon intensity per zone: show France next to a coal-heavy grid. The ratio is large — check the current figures live rather than quoting one. Hosting is a small share of the total footprint (devices dominate): do not let a "green host" replace the work on the code.
-->

---

# The back-end checklist

<div style="display: flex; gap: 2em;">
<div>

### API and HTTP

- **Paginate**: a default, a maximum
- **Select** fields, **filter** on the server
- **Compress** text, `Cache-Control`, `ETag` / 304
- **Batch** calls, cache what is shared

</div>
<div>

### Data and infra

- No **N+1** — count the queries in a test
- **Index** and `EXPLAIN`
- A **retention** for every table that grows
- **Async**, **batch**, **schedule**
- **Right-size**, shut down idle, pick the **region**

</div>
</div>

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 04 — A sober API

workshops/04_backend/

`workshops/04_backend`

<!--
2 h 30. The starter is the solution of workshop 03. Fix in the order of the README: pagination and fields, server-side filters, N+1 (watch the query counter drop), index (EXPLAIN QUERY PLAN), compression, cache and ETag, purge. Measure the JSON of the home before/after: transferred and decoded. Going further: a batch job, and the carbon intensity of the hosting region.
-->
