import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import type { SQLInputValue } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyCompress from '@fastify/compress';
import fastifyStatic from '@fastify/static';
import { createDb } from './db.ts';
import type { Db } from './db.ts';
import { purgeAccessLogs } from './retention.ts';

export type AppOptions = { db?: Db; webRoot?: string; logger?: boolean; retentionDays?: number; now?: () => number };

export type Trail = {
  id: number;
  name: string;
  region: string;
  difficulty: string;
  length_km: number;
  elevation_m: number;
  duration_min: number;
  description: string;
  photo: string;
  lat: number;
  lon: number;
  video_id: string;
};

export type Review = { id: number; trail_id: number; author: string; rating: number; comment: string; created_at: string };

type Query = { q?: string; region?: string; difficulty?: string; sort?: string; near?: string; fields?: string; limit?: string; offset?: string };

const LIST_FIELDS = ['id', 'name', 'region', 'difficulty', 'length_km', 'elevation_m', 'duration_min', 'photo', 'lat', 'lon', 'rating', 'reviews'];
const ALL_FIELDS = [...LIST_FIELDS, 'description', 'video_id'];
const SORTS: Record<string, string> = {
  rating: 'AVG(r.rating) IS NULL, AVG(r.rating) DESC, t.id',
  name: 't.name, t.id',
  length_km: 't.length_km, t.id',
};
const DAY = 24 * 60 * 60 * 1000;
const MAX_BATCH = 50;

type NewReview = { trail_id: number; author: string; rating: number; comment: string };

function isNewReview(value: unknown): value is NewReview {
  if (typeof value !== 'object' || value === null) return false;
  const { trail_id, author, rating, comment } = value as Record<string, unknown>;
  return (
    Number.isInteger(trail_id) &&
    typeof author === 'string' &&
    author.trim() !== '' &&
    typeof comment === 'string' &&
    comment.trim() !== '' &&
    Number.isInteger(rating) &&
    (rating as number) >= 1 &&
    (rating as number) <= 5
  );
}

const defaultWebRoot = fileURLToPath(new URL('../web/dist', import.meta.url));

function integer(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : Math.min(max, Math.max(min, parsed));
}

function selectedFields(fields: string | undefined) {
  if (!fields) return LIST_FIELDS;
  const asked = fields.split(',').map((field) => field.trim());
  const known = ALL_FIELDS.filter((field) => asked.includes(field));
  return known.length ? known : LIST_FIELDS;
}

function column(field: string) {
  if (field === 'rating') return 'ROUND(AVG(r.rating), 1) AS rating';
  if (field === 'reviews') return 'COUNT(r.id) AS reviews';
  return `t.${field}`;
}

export function buildApp(options: AppOptions = {}) {
  const store = options.db ?? createDb();
  const webRoot = options.webRoot ?? defaultWebRoot;
  const now = options.now ?? Date.now;
  const retentionDays = options.retentionDays ?? 90;
  const app = Fastify({ logger: options.logger ?? false });

  app.register(fastifyCompress, { threshold: 1024, encodings: ['br', 'gzip'] });

  app.addHook('onRequest', async (request) => {
    store.run(
      'INSERT INTO access_logs (method, path, user_agent, created_at) VALUES (?, ?, ?, ?)',
      request.method,
      request.url,
      request.headers['user-agent'] ?? '',
      new Date(now()).toISOString(),
    );
  });

  let purgeTimer: ReturnType<typeof setInterval> | undefined;
  const purge = () => {
    const deleted = purgeAccessLogs(store, now(), retentionDays);
    app.log.info({ deleted, retentionDays }, 'access logs purged');
  };
  app.addHook('onReady', async () => {
    purge();
    purgeTimer = setInterval(purge, DAY);
    purgeTimer.unref();
  });
  app.addHook('onClose', async () => clearInterval(purgeTimer));

  app.register(async (api) => {
    api.get<{ Querystring: Query }>('/api/trails', async (request, reply) => {
      const { q, region, difficulty, sort, near, fields, limit, offset } = request.query;
      const conditions: string[] = [];
      const params: SQLInputValue[] = [];
      if (q?.trim()) {
        conditions.push('t.name LIKE ?');
        params.push(`%${q.trim()}%`);
      }
      if (region) {
        conditions.push('t.region = ?');
        params.push(region);
      }
      if (difficulty) {
        conditions.push('t.difficulty = ?');
        params.push(difficulty);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      let order = SORTS[sort ?? ''] ?? 't.id';
      const orderParams: SQLInputValue[] = [];
      const [lat, lon] = (near ?? '').split(',').map(Number);
      if (near && Number.isFinite(lat) && Number.isFinite(lon)) {
        order = '(t.lat - ?) * (t.lat - ?) + (t.lon - ?) * (t.lon - ?) * ?, t.id';
        orderParams.push(lat, lat, lon, lon, Math.cos((lat * Math.PI) / 180) ** 2);
      }

      const pageSize = integer(limit, 20, 1, 100);
      const skip = integer(offset, 0, 0, Number.MAX_SAFE_INTEGER);
      const rows = store.all<Record<string, unknown> & { total: number }>(
        `SELECT ${selectedFields(fields).map(column).join(', ')}, COUNT(*) OVER () AS total
         FROM trails t LEFT JOIN reviews r ON r.trail_id = t.id
         ${where}
         GROUP BY t.id
         ORDER BY ${order}
         LIMIT ? OFFSET ?`,
        ...params,
        ...orderParams,
        pageSize,
        skip,
      );
      const total = rows.length
        ? rows[0].total
        : (store.get<{ total: number }>(`SELECT COUNT(*) AS total FROM trails t ${where}`, ...params)?.total ?? 0);
      const items = rows.map(({ total: _total, ...item }) => item);
      reply.header('cache-control', 'public, max-age=300');
      return { items, total };
    });

    api.get('/api/regions', async (_request, reply) => {
      reply.header('cache-control', 'public, max-age=86400');
      return store.all<{ region: string }>('SELECT DISTINCT region FROM trails ORDER BY region').map(({ region }) => region);
    });

    api.get<{ Params: { id: string } }>('/api/trails/:id', async (request, reply) => {
      const id = Number(request.params.id);
      const trail = store.get<Trail>('SELECT * FROM trails WHERE id = ?', id);
      if (!trail) return reply.code(404).send({ error: 'Trail not found' });
      const reviews = store.all<Review>('SELECT * FROM reviews WHERE trail_id = ? ORDER BY created_at DESC', id);
      const total = reviews.reduce((sum, review) => sum + review.rating, 0);
      const rating = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : null;
      const body = JSON.stringify({ ...trail, rating, reviews: reviews.length, reviewList: reviews });
      const etag = `"${createHash('sha1').update(body).digest('base64url')}"`;
      reply.header('etag', etag).header('cache-control', 'no-cache');
      if (request.headers['if-none-match'] === etag) return reply.code(304).send();
      return reply.type('application/json; charset=utf-8').send(body);
    });

    api.post<{ Params: { id: string }; Body: { author?: string; rating?: number; comment?: string } }>(
      '/api/trails/:id/reviews',
      async (request, reply) => {
        const id = Number(request.params.id);
        const { author, rating, comment } = request.body ?? {};
        if (!store.get('SELECT id FROM trails WHERE id = ?', id)) return reply.code(404).send({ error: 'Trail not found' });
        if (!author || !comment || typeof rating !== 'number' || rating < 1 || rating > 5) {
          return reply.code(400).send({ error: 'author, comment and a rating from 1 to 5 are required' });
        }
        const createdAt = new Date(now()).toISOString();
        const { lastInsertRowid } = store.run(
          'INSERT INTO reviews (trail_id, author, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)',
          id,
          author,
          rating,
          comment,
          createdAt,
        );
        return reply.code(201).send({ id: Number(lastInsertRowid), trail_id: id, author, rating, comment, created_at: createdAt });
      },
    );

    api.post<{ Body: unknown }>('/api/reviews/batch', async (request, reply) => {
      const batch = request.body;
      if (!Array.isArray(batch) || batch.length === 0 || batch.length > MAX_BATCH) {
        return reply.code(400).send({ error: `an array of 1 to ${MAX_BATCH} reviews is expected` });
      }
      if (!batch.every(isNewReview)) {
        return reply.code(400).send({ error: 'each review needs a trail_id, an author, a comment and a rating from 1 to 5' });
      }
      const trailIds = [...new Set(batch.map((review) => review.trail_id))];
      const known = store.all<{ id: number }>(
        `SELECT id FROM trails WHERE id IN (${trailIds.map(() => '?').join(', ')})`,
        ...trailIds,
      );
      if (known.length !== trailIds.length) return reply.code(404).send({ error: 'Trail not found' });

      const createdAt = new Date(now()).toISOString();
      const insert = store.db.prepare(
        'INSERT INTO reviews (trail_id, author, rating, comment, created_at) VALUES (?, ?, ?, ?, ?) RETURNING *',
      );
      store.db.exec('BEGIN');
      try {
        const stored = batch.map(({ trail_id, author, rating, comment }) => insert.get(trail_id, author, rating, comment, createdAt) as Review);
        store.db.exec('COMMIT');
        return reply.code(201).send(stored);
      } catch (error) {
        store.db.exec('ROLLBACK');
        throw error;
      }
    });

    if (existsSync(webRoot)) {
      api.register(fastifyStatic, {
        root: webRoot,
        wildcard: false,
        setHeaders: (staticReply, path) => {
          if (path.includes('/assets/')) staticReply.header('cache-control', 'public, max-age=31536000, immutable');
          else if (path.includes('/photos/')) staticReply.header('cache-control', 'public, max-age=604800');
        },
      });
      api.setNotFoundHandler((request, reply) => {
        if (request.method !== 'GET' || request.url.startsWith('/api/')) {
          return reply.code(404).send({ error: 'Not found' });
        }
        return reply.sendFile('index.html');
      });
    }
  });

  return app;
}
