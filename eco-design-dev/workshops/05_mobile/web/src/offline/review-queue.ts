import type { NewReview } from '../api.ts';

export type QueuedReview = NewReview & { trail_id: number };

export type ReviewStorage = Pick<Storage, 'getItem' | 'setItem'>;

export type ReviewQueue = {
  add(review: QueuedReview): void;
  pending(): QueuedReview[];
  flush(): Promise<number>;
};

export function createReviewQueue(options: { storage: ReviewStorage; send: (reviews: QueuedReview[]) => Promise<unknown> }): ReviewQueue {
  return {
    add() {
      throw new Error('TODO workshop 05');
    },
    pending() {
      throw new Error('TODO workshop 05');
    },
    async flush() {
      throw new Error('TODO workshop 05');
    },
  };
}
