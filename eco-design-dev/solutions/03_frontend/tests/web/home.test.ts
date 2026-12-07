import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '../../web/src/pages/HomePage.vue';
import { trails } from './fixtures.ts';
import { renderPage } from './render.ts';

const serveTrails = () => vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(trails));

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

    expect(fetch).toHaveBeenCalledTimes(1);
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
