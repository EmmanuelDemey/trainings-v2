import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../../server/app.ts';
import { createDb } from '../../server/db.ts';

const store = createDb({ trails: 20, reviews: 100, logDays: 1, logsPerDay: 1 });
const app = buildApp({ db: store, webRoot: '/nonexistent' });

beforeAll(() => app.ready());
afterAll(() => app.close());

const review = (comment: string, trail_id = 5) => ({ trail_id, author: 'Camille', rating: 4, comment });
const countReviews = () => (store.db.prepare('SELECT COUNT(*) AS n FROM reviews').get() as { n: number }).n;
const postBatch = (payload: unknown) => app.inject({ method: 'POST', url: '/api/reviews/batch', payload: payload as object });

describe('POST /api/reviews/batch', () => {
  it('answers 201 Created', async () => {
    const response = await postBatch([review('first'), review('second')]);

    expect(response.statusCode).toBe(201);
  });

  it('stores every review of the batch', async () => {
    const before = countReviews();

    await postBatch([review('one'), review('two'), review('three', 7)]);

    expect(countReviews()).toBe(before + 3);
  });

  it('answers the stored reviews with their id', async () => {
    const response = await postBatch([review('alpha'), review('beta', 7)]);

    expect(response.json()).toEqual([
      expect.objectContaining({ id: expect.any(Number), trail_id: 5, comment: 'alpha' }),
      expect.objectContaining({ id: expect.any(Number), trail_id: 7, comment: 'beta' }),
    ]);
  });

  it('shows the reviews on the trail afterwards', async () => {
    await postBatch([review('seen on the trail page', 9)]);

    const trail = (await app.inject('/api/trails/9')).json<{ reviewList: { comment: string }[] }>();
    expect(trail.reviewList.map(({ comment }) => comment)).toContain('seen on the trail page');
  });

  it('refuses a body that is not an array', async () => {
    const response = await postBatch(review('alone'));

    expect(response.statusCode).toBe(400);
  });

  it('refuses an empty batch', async () => {
    const response = await postBatch([]);

    expect(response.statusCode).toBe(400);
  });

  it('refuses a batch of more than 50 reviews', async () => {
    const response = await postBatch(Array.from({ length: 51 }, (_, index) => review(`review ${index}`)));

    expect(response.statusCode).toBe(400);
  });

  it('refuses the batch when one review is invalid', async () => {
    const response = await postBatch([review('fine'), { ...review('bad'), rating: 9 }]);

    expect(response.statusCode).toBe(400);
  });

  it('stores nothing when one review is invalid', async () => {
    const before = countReviews();

    await postBatch([review('fine'), { ...review('bad'), rating: 9 }]);

    expect(countReviews()).toBe(before);
  });

  it('stores nothing when one review is on an unknown trail', async () => {
    const before = countReviews();

    await postBatch([review('fine'), review('lost', 99_999)]);

    expect(countReviews()).toBe(before);
  });
});
