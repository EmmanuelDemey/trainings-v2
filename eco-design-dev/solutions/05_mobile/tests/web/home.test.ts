import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent } from '@testing-library/vue';
import HomePage from '../../web/src/pages/HomePage.vue';
import { trails } from './fixtures.ts';
import { renderPage } from './render.ts';

const serveTrails = (total = trails.length) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
    String(input).startsWith('/api/regions') ? Response.json(['Alps', 'Jura']) : Response.json({ items: trails, total }),
  );

const trailRequests = (fetch: ReturnType<typeof serveTrails>) =>
  fetch.mock.calls.map(([input]) => new URL(String(input), 'http://localhost')).filter(({ pathname }) => pathname === '/api/trails');

afterEach(() => {
  vi.useRealTimers();
});

describe('HomePage', () => {
  it('lists the trails returned by the API', async () => {
    using _fetch = serveTrails();
    const { findAllByRole } = await renderPage(HomePage);

    expect(await findAllByRole('article')).toHaveLength(trails.length);
  });

  it('fetches the trails once, without polling the API', async () => {
    vi.useFakeTimers();
    using fetch = serveTrails();
    await renderPage(HomePage);

    await vi.advanceTimersByTimeAsync(60_000);

    expect(trailRequests(fetch)).toHaveLength(1);
  });

  it('asks the API for one page of trails, not the whole catalogue', async () => {
    using fetch = serveTrails();
    const { findAllByRole } = await renderPage(HomePage);
    await findAllByRole('article');

    expect(Number(trailRequests(fetch)[0].searchParams.get('limit'))).toBeGreaterThan(0);
  });

  it('asks the API for the next page when the user wants more trails', async () => {
    using fetch = serveTrails(50);
    const { findByRole } = await renderPage(HomePage);

    await fireEvent.click(await findByRole('button', { name: 'Show more trails' }));

    expect(trailRequests(fetch).at(-1)?.searchParams.get('offset')).toBe(String(trails.length));
  });

  it('lets the server filter the trails by region', async () => {
    using fetch = serveTrails();
    const { findByRole, findAllByRole } = await renderPage(HomePage);
    await findAllByRole('article');
    await findByRole('option', { name: 'Jura' });

    await fireEvent.update(await findByRole('combobox', { name: 'Region' }), 'Jura');

    await vi.waitFor(() => expect(trailRequests(fetch).at(-1)?.searchParams.get('region')).toBe('Jura'));
  });
});

describe('HomePage hero', () => {
  const hero = async () => {
    using _fetch = serveTrails();
    const { getByRole } = await renderPage(HomePage);
    return getByRole('img', { name: /mountains/i }) as HTMLImageElement;
  };

  it('is offered in AVIF', async () => {
    const image = await hero();

    expect(image.closest('picture')?.querySelector('source[type="image/avif"]')?.getAttribute('srcset')).toContain('hero-1200.avif');
  });

  it('is fetched first, with a high priority', async () => {
    const image = await hero();

    expect(image.getAttribute('fetchpriority')).toBe('high');
  });

  it('is not lazy: it is the first thing seen', async () => {
    const image = await hero();

    expect(image.getAttribute('loading')).not.toBe('lazy');
  });

  it('reserves its space with width and height', async () => {
    const image = await hero();

    expect(image.getAttribute('width')).toBeTruthy();
    expect(image.getAttribute('height')).toBeTruthy();
  });
});
