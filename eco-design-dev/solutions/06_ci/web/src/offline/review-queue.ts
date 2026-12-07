import type { TrailReview } from '../api.ts';

export type QueuedReview = TrailReview;

export type ReviewStorage = Pick<Storage, 'getItem' | 'setItem'>;

export type ReviewQueue = {
  add(review: QueuedReview): void;
  pending(): QueuedReview[];
  flush(): Promise<number>;
};

const KEY = 'trailhead:pending-reviews';

export function createReviewQueue(options: { storage: ReviewStorage; send: (reviews: QueuedReview[]) => Promise<unknown> }): ReviewQueue {
  const { storage, send } = options;
  let inFlight: Promise<number> | undefined;

  const pending = (): QueuedReview[] => JSON.parse(storage.getItem(KEY) ?? '[]');
  const save = (reviews: QueuedReview[]) => storage.setItem(KEY, JSON.stringify(reviews));

  async function sendPending() {
    const batch = pending();
    if (!batch.length) return 0;
    await send(batch);
    save(pending().slice(batch.length));
    return batch.length;
  }

  return {
    add(review) {
      save([...pending(), review]);
    },
    pending,
    flush() {
      inFlight ??= sendPending().finally(() => {
        inFlight = undefined;
      });
      return inFlight;
    },
  };
}
