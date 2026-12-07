import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { createDb } from './db.ts';
import type { Db } from './db.ts';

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

type Stats = { rating: number | null; reviews: number };

const defaultWebRoot = fileURLToPath(new URL('../web/dist', import.meta.url));

export function buildApp(options: AppOptions = {}) {
  const store = options.db ?? createDb();
  const webRoot = options.webRoot ?? defaultWebRoot;
  const app = Fastify({ logger: options.logger ?? false });

  app.addHook('onRequest', async (request) => {
    store.run(
      'INSERT INTO access_logs (method, path, user_agent, created_at) VALUES (?, ?, ?, ?)',
      request.method,
      request.url,
      request.headers['user-agent'] ?? '',
      new Date().toISOString(),
    );
  });

  const statsOf = (id: number) => {
    const stats = store.get<Stats>('SELECT AVG(rating) AS rating, COUNT(*) AS reviews FROM reviews WHERE trail_id = ?', id);
    return { rating: stats?.rating == null ? null : Math.round(stats.rating * 10) / 10, reviews: stats?.reviews ?? 0 };
  };

  app.get('/api/trails', async () => {
    const trails = store.all<Trail>('SELECT * FROM trails ORDER BY id');
    return trails.map((trail) => ({ ...trail, ...statsOf(trail.id) }));
  });

  app.get('/api/regions', async () => {
    return store.all<{ region: string }>('SELECT DISTINCT region FROM trails ORDER BY region').map(({ region }) => region);
  });

  app.get<{ Params: { id: string } }>('/api/trails/:id', async (request, reply) => {
    const id = Number(request.params.id);
    const trail = store.get<Trail>('SELECT * FROM trails WHERE id = ?', id);
    if (!trail) return reply.code(404).send({ error: 'Trail not found' });
    const reviews = store.all<Review>('SELECT * FROM reviews WHERE trail_id = ? ORDER BY created_at DESC', id);
    return { ...trail, ...statsOf(id), reviewList: reviews };
  });

  app.post<{ Params: { id: string }; Body: { author?: string; rating?: number; comment?: string } }>(
    '/api/trails/:id/reviews',
    async (request, reply) => {
      const id = Number(request.params.id);
      const { author, rating, comment } = request.body ?? {};
      if (!store.get('SELECT id FROM trails WHERE id = ?', id)) return reply.code(404).send({ error: 'Trail not found' });
      if (!author || !comment || typeof rating !== 'number' || rating < 1 || rating > 5) {
        return reply.code(400).send({ error: 'author, comment and a rating from 1 to 5 are required' });
      }
      const createdAt = new Date().toISOString();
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

  if (existsSync(webRoot)) {
    app.register(fastifyStatic, { root: webRoot, wildcard: false });
    app.setNotFoundHandler((request, reply) => {
      if (request.method !== 'GET' || request.url.startsWith('/api/')) {
        return reply.code(404).send({ error: 'Not found' });
      }
      return reply.sendFile('index.html');
    });
  }

  return app;
}
