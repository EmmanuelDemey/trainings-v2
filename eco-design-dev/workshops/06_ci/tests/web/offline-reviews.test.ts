import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/vue';
import ReviewForm from '../../web/src/components/ReviewForm.vue';
import { syncReviewsWhenOnline } from '../../web/src/offline/reviews.ts';

const created = (id: number) => ({ id, trail_id: 12, author: 'Camille', rating: 4, comment: 'Lovely', created_at: '2026-12-01T10:00:00Z' });

const serveApi = () =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) =>
    Response.json(init?.method === 'POST' ? created(1) : [], { status: 201 }),
  );

const failNetwork = () => vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

const connection = (online: boolean) => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);

async function write(form: ReturnType<typeof render>, comment: string) {
  await fireEvent.update(form.getByRole('textbox', { name: 'Your name' }), 'Camille');
  await fireEvent.update(form.getByRole('textbox', { name: 'Your review' }), comment);
  await fireEvent.submit(form.getByRole('button', { name: 'Post' }).closest('form')!);
}

beforeEach(() => {
  localStorage.clear();
});

describe('ReviewForm, online', () => {
  it('posts the review right away', async () => {
    using _online = connection(true);
    using fetch = serveApi();
    const form = render(ReviewForm, { props: { trailId: 12 } });

    await write(form, 'Lovely');

    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/trails/12/reviews', expect.objectContaining({ method: 'POST' })));
  });
});

describe('ReviewForm, offline', () => {
  it('does not try the network', async () => {
    using _online = connection(false);
    using fetch = serveApi();
    const form = render(ReviewForm, { props: { trailId: 12 } });

    await write(form, 'Lovely');

    expect(fetch).not.toHaveBeenCalled();
  });

  it('tells the user the review will be sent when the connection is back', async () => {
    using _online = connection(false);
    using _fetch = serveApi();
    const form = render(ReviewForm, { props: { trailId: 12 } });

    await write(form, 'Lovely');

    expect((await form.findByRole('status')).textContent).toMatch(/back online/);
  });

  it('keeps the review when the network fails while posting', async () => {
    using _online = connection(true);
    using _fetch = failNetwork();
    const form = render(ReviewForm, { props: { trailId: 12 } });

    await write(form, 'Lovely');

    expect((await form.findByRole('status')).textContent).toMatch(/back online/);
  });
});

describe('Reviews written offline, when the connection comes back', () => {
  async function writeThreeOffline() {
    const online = connection(false);
    const form = render(ReviewForm, { props: { trailId: 12 } });
    await write(form, 'First');
    await write(form, 'Second');
    await write(form, 'Third');
    online.mockReturnValue(true);
    return online;
  }

  it('are sent in one single request', async () => {
    using fetch = serveApi();
    using _sync = syncReviewsWhenOnline(window);
    using _online = await writeThreeOffline();

    window.dispatchEvent(new Event('online'));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  });

  it('are sent to the batch endpoint', async () => {
    using fetch = serveApi();
    using _sync = syncReviewsWhenOnline(window);
    using _online = await writeThreeOffline();

    window.dispatchEvent(new Event('online'));

    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/reviews/batch', expect.objectContaining({ method: 'POST' })));
  });

  it('travel together in the batch', async () => {
    using fetch = serveApi();
    using _sync = syncReviewsWhenOnline(window);
    using _online = await writeThreeOffline();

    window.dispatchEvent(new Event('online'));

    await waitFor(() => expect(fetch).toHaveBeenCalled());
    const sent = JSON.parse(String(fetch.mock.calls[0][1]?.body));
    expect(sent.map((review: { comment: string }) => review.comment)).toEqual(['First', 'Second', 'Third']);
  });

  it('are not sent again once delivered', async () => {
    using fetch = serveApi();
    using _sync = syncReviewsWhenOnline(window);
    using _online = await writeThreeOffline();
    window.dispatchEvent(new Event('online'));
    await waitFor(() => expect(fetch).toHaveBeenCalled());

    window.dispatchEvent(new Event('online'));
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
