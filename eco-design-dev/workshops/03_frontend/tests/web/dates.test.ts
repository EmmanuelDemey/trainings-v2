import { describe, expect, it, vi } from 'vitest';
import { timeAgo } from '../../web/src/dates.ts';

const now = new Date('2026-11-30T12:00:00Z');

describe('timeAgo', () => {
  it('says how many days ago a review was posted', () => {
    expect(timeAgo('2026-11-27T12:00:00Z', now)).toBe('3 days ago');
  });

  it('says how many hours ago a review was posted', () => {
    expect(timeAgo('2026-11-30T07:00:00Z', now)).toBe('5 hours ago');
  });

  it('relies on the browser’s Intl.RelativeTimeFormat', () => {
    using relativeTimeFormat = vi.spyOn(Intl, 'RelativeTimeFormat');

    timeAgo('2026-11-27T12:00:00Z', now);

    expect(relativeTimeFormat).toHaveBeenCalled();
  });
});
