import { postReviews } from '../api.ts';
import { createReviewQueue } from './review-queue.ts';

export const reviewQueue = createReviewQueue({ storage: localStorage, send: postReviews });

export function syncReviewsWhenOnline(target: Window): Disposable {
  const flush = () => {
    reviewQueue.flush().catch(() => undefined);
  };
  target.addEventListener('online', flush);
  if (target.navigator.onLine) flush();
  return {
    [Symbol.dispose]() {
      target.removeEventListener('online', flush);
    },
  };
}
