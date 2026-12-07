import { createReviewQueue } from './review-queue.ts';

export const reviewQueue = createReviewQueue({
  storage: localStorage,
  send: async () => {
    throw new Error('TODO workshop 05');
  },
});

export function syncReviewsWhenOnline(target: Window): Disposable {
  throw new Error('TODO workshop 05');
}
