import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../../server/app.ts';
import { createDb, SEED_NOW } from '../../server/db.ts';
import { purgeAccessLogs } from '../../server/retention.ts';

const DAY = 24 * 60 * 60 * 1000;

const store = createDb({ trails: 150, reviews: 1500, logDays: 2, logsPerDay: 5 });
const app = buildApp({ db: store, webRoot: '/nonexistent' });

beforeAll(() => app.ready());
afterAll(() => app.close());

type Item = Record<string, unknown> & { id: number; name: string; region: string; lat: number; lon: number };
type Page = { items: Item[]; total: number };

const list = async (query = '') => (await app.inject(`/api/trails${query}`)).json<Page>();

describe('GET /api/trails, paginated', () => {
  it('answers a page of items with the total count', async () => {
    const page = await list();

    expect(page).toEqual({ items: expect.any(Array), total: 150 });
  });

  it('sends 20 trails by default', async () => {
    const { items } = await list();

    expect(items).toHaveLength(20);
  });

  it('sends the number of trails asked with limit', async () => {
    const { items } = await list('?limit=5');

    expect(items).toHaveLength(5);
  });

  it('never sends more than 100 trails in one page', async () => {
    const { items } = await list('?limit=1000');

    expect(items).toHaveLength(100);
  });

  it('skips the trails before offset', async () => {
    const firstTen = await list('?limit=10');
    const fromFifth = await list('?limit=5&offset=5');

    expect(fromFifth.items.map(({ id }) => id)).toEqual(firstTen.items.slice(5).map(({ id }) => id));
  });

  it('gives each trail its rating and number of reviews', async () => {
    const { items } = await list('?limit=1');

    expect(items[0]).toMatchObject({ rating: expect.any(Number), reviews: expect.any(Number) });
  });
});

describe('GET /api/trails, fields', () => {
  it('leaves the long description out of the list', async () => {
    const { items } = await list();

    expect(items.every((item) => !('description' in item))).toBe(true);
  });

  it('sends only the fields asked for', async () => {
    const { items } = await list('?fields=id,name,description');

    expect(Object.keys(items[0]).sort()).toEqual(['description', 'id', 'name']);
  });
});

describe('GET /api/trails, server-side search', () => {
  it('keeps only the trails of the region asked', async () => {
    const { items, total } = await list('?region=Jura&limit=100');

    expect(total).toBeGreaterThan(0);
    expect(items.every((item) => item.region === 'Jura')).toBe(true);
  });

  it('keeps only the trails whose name matches q', async () => {
    const { items, total } = await list('?q=lake&limit=100');

    expect(total).toBeGreaterThan(0);
    expect(items.every((item) => /lake/i.test(item.name))).toBe(true);
  });

  it('counts the matching trails, not the whole catalogue', async () => {
    const { total } = await list('?region=Jura');

    expect(total).toBeLessThan(150);
  });

  it('sorts the trails nearest first when asked for a position', async () => {
    const target = (await list('?offset=42&limit=1')).items[0];

    const { items } = await list(`?near=${target.lat},${target.lon}&limit=3`);

    expect(items[0].id).toBe(target.id);
  });
});

describe('GET /api/trails, database work', () => {
  it('reads a page with at most 2 SQL queries', async () => {
    store.resetQueries();

    await app.inject('/api/trails?limit=50');

    expect(store.queries()).toBeLessThanOrEqual(2);
  });

  it('finds the reviews of a trail through an index', () => {
    const plan = store.db
      .prepare('EXPLAIN QUERY PLAN SELECT * FROM reviews WHERE trail_id = ? ORDER BY created_at DESC')
      .all(7) as { detail: string }[];

    expect(plan.map(({ detail }) => detail).join(' | ')).toMatch(/USING (COVERING )?INDEX/);
  });
});

describe('HTTP compression', () => {
  it('gzips a large JSON answer when the client accepts gzip', async () => {
    const response = await app.inject({ url: '/api/trails?limit=100', headers: { 'accept-encoding': 'gzip' } });

    expect(response.headers['content-encoding']).toBe('gzip');
    expect(JSON.parse(gunzipSync(response.rawPayload).toString()).items).toHaveLength(100);
  });

  it('compresses a large JSON answer with brotli when the client accepts br', async () => {
    const response = await app.inject({ url: '/api/trails?limit=100', headers: { 'accept-encoding': 'br' } });

    expect(response.headers['content-encoding']).toBe('br');
    expect(JSON.parse(brotliDecompressSync(response.rawPayload).toString()).items).toHaveLength(100);
  });

  it('sends plain JSON to a client that accepts no compression', async () => {
    const response = await app.inject({ url: '/api/trails?limit=100', headers: { 'accept-encoding': 'identity' } });

    expect(response.headers['content-encoding']).toBeUndefined();
  });
});

describe('HTTP cache', () => {
  it('lets the browser keep the regions', async () => {
    const response = await app.inject('/api/regions');

    expect(response.headers['cache-control']).toMatch(/max-age=[1-9]\d*/);
  });

  it('tags a trail with an ETag', async () => {
    const response = await app.inject('/api/trails/7');

    expect(response.headers.etag).toBeTruthy();
  });

  it('answers 304 without a body when the trail has not changed', async () => {
    const { etag } = (await app.inject('/api/trails/7')).headers;

    const response = await app.inject({ url: '/api/trails/7', headers: { 'if-none-match': String(etag) } });

    expect(response.statusCode).toBe(304);
    expect(response.body).toBe('');
  });

  it('changes the ETag of a trail when a review is added', async () => {
    const before = (await app.inject('/api/trails/8')).headers.etag;
    await app.inject({ method: 'POST', url: '/api/trails/8/reviews', payload: { author: 'Ada', rating: 5, comment: 'Superb.' } });

    const after = (await app.inject('/api/trails/8')).headers.etag;

    expect(after).not.toBe(before);
  });
});

describe('purgeAccessLogs', () => {
  const logsSince = (db: ReturnType<typeof createDb>, since: number) =>
    db.db.prepare('SELECT COUNT(*) AS count FROM access_logs WHERE created_at >= ?').get(new Date(since).toISOString()) as {
      count: number;
    };
  const allLogs = (db: ReturnType<typeof createDb>) =>
    (db.db.prepare('SELECT COUNT(*) AS count FROM access_logs').get() as { count: number }).count;

  it('deletes the logs older than the retention period', () => {
    const db = createDb({ trails: 5, reviews: 10, logDays: 60, logsPerDay: 4 });

    purgeAccessLogs(db, SEED_NOW, 30);

    expect(allLogs(db)).toBe(logsSince(db, SEED_NOW - 30 * DAY).count);
  });

  it('keeps the recent logs', () => {
    const db = createDb({ trails: 5, reviews: 10, logDays: 60, logsPerDay: 4 });
    const recent = logsSince(db, SEED_NOW - 30 * DAY).count;

    purgeAccessLogs(db, SEED_NOW, 30);

    expect(recent).toBeGreaterThan(0);
    expect(allLogs(db)).toBe(recent);
  });

  it('is run by the server when it starts', async () => {
    const db = createDb({ trails: 5, reviews: 10, logDays: 60, logsPerDay: 4 });
    const server = buildApp({ db, webRoot: '/nonexistent', retentionDays: 30, now: () => SEED_NOW });

    await server.ready();
    await server.close();

    expect(allLogs(db)).toBe(logsSince(db, SEED_NOW - 30 * DAY).count);
  });
});
