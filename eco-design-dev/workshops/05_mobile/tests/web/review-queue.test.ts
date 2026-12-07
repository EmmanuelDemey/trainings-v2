import { describe, expect, it, vi } from 'vitest';
import { createReviewQueue } from '../../web/src/offline/review-queue.ts';
import type { QueuedReview, ReviewStorage } from '../../web/src/offline/review-queue.ts';

const memoryStorage = (): ReviewStorage => {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value);
    },
  };
};

const review = (comment: string): QueuedReview => ({ trail_id: 5, author: 'Camille', rating: 4, comment });

describe('createReviewQueue', () => {
  it('has nothing pending at first', () => {
    const queue = createReviewQueue({ storage: memoryStorage(), send: vi.fn(async () => undefined) });

    expect(queue.pending()).toEqual([]);
  });

  it('keeps the reviews added while offline', () => {
    const queue = createReviewQueue({ storage: memoryStorage(), send: vi.fn(async () => undefined) });

    queue.add(review('first'));
    queue.add(review('second'));

    expect(queue.pending()).toEqual([review('first'), review('second')]);
  });

  it('keeps the pending reviews across a reload of the page', () => {
    const storage = memoryStorage();
    createReviewQueue({ storage, send: vi.fn(async () => undefined) }).add(review('first'));

    const reloaded = createReviewQueue({ storage, send: vi.fn(async () => undefined) });

    expect(reloaded.pending()).toEqual([review('first')]);
  });

  it('sends every pending review in one single call', async () => {
    const send = vi.fn(async () => undefined);
    const queue = createReviewQueue({ storage: memoryStorage(), send });
    queue.add(review('first'));
    queue.add(review('second'));
    queue.add(review('third'));

    await queue.flush();

    expect(send.mock.calls).toEqual([[[review('first'), review('second'), review('third')]]]);
  });

  it('empties the queue once the batch is sent', async () => {
    const queue = createReviewQueue({ storage: memoryStorage(), send: vi.fn(async () => undefined) });
    queue.add(review('first'));

    await queue.flush();

    expect(queue.pending()).toEqual([]);
  });

  it('tells how many reviews it sent', async () => {
    const queue = createReviewQueue({ storage: memoryStorage(), send: vi.fn(async () => undefined) });
    queue.add(review('first'));
    queue.add(review('second'));

    expect(await queue.flush()).toBe(2);
  });

  it('sends nothing when nothing is pending', async () => {
    const send = vi.fn(async () => undefined);
    const queue = createReviewQueue({ storage: memoryStorage(), send });

    await queue.flush();

    expect(send).not.toHaveBeenCalled();
  });

  it('keeps the reviews when the batch could not be sent', async () => {
    const queue = createReviewQueue({ storage: memoryStorage(), send: vi.fn(async () => Promise.reject(new TypeError('offline'))) });
    queue.add(review('first'));

    await queue.flush().catch(() => undefined);

    expect(queue.pending()).toEqual([review('first')]);
  });

  it('keeps a review added while the batch is on its way', async () => {
    const queue = createReviewQueue({
      storage: memoryStorage(),
      send: vi.fn(async () => {
        queue.add(review('late'));
      }),
    });
    queue.add(review('first'));

    await queue.flush();

    expect(queue.pending()).toEqual([review('late')]);
  });
});
