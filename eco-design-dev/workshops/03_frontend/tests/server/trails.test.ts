import { beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../../server/app.ts';
import { createDb } from '../../server/db.ts';

const app = buildApp({ db: createDb({ trails: 30, reviews: 300, logDays: 2, logsPerDay: 5 }), webRoot: '/nonexistent' });

beforeAll(() => app.ready());

describe('GET /api/trails/:id', () => {
  it('returns the trail with its reviews', async () => {
    const response = await app.inject('/api/trails/7');

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: 7, name: expect.any(String), reviewList: expect.any(Array) });
  });

  it('answers 404 for a trail that does not exist', async () => {
    const response = await app.inject('/api/trails/9999');

    expect(response.statusCode).toBe(404);
  });
});

describe('POST /api/trails/:id/reviews', () => {
  it('adds the review to the trail', async () => {
    const review = { author: 'Ada', rating: 4, comment: 'Lovely loop around the lake.' };

    const created = await app.inject({ method: 'POST', url: '/api/trails/3/reviews', payload: review });
    const trail = (await app.inject('/api/trails/3')).json();

    expect(created.statusCode).toBe(201);
    expect(trail.reviewList).toContainEqual(expect.objectContaining(review));
  });

  it('refuses a review without a rating', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/trails/3/reviews', payload: { author: 'Ada', comment: 'Nice' } });

    expect(response.statusCode).toBe(400);
  });
});

describe('GET /api/regions', () => {
  it('lists every region once', async () => {
    const regions: string[] = (await app.inject('/api/regions')).json();

    expect(regions.length).toBeGreaterThan(1);
    expect(new Set(regions).size).toBe(regions.length);
  });
});
