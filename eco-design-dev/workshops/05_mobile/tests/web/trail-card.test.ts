import { describe, expect, it } from 'vitest';
import TrailCard from '../../web/src/components/TrailCard.vue';
import { lakeTrail } from './fixtures.ts';
import { renderPage } from './render.ts';

async function cardImage() {
  const { getByRole } = await renderPage(TrailCard, { trail: lakeTrail });
  return getByRole('img', { name: lakeTrail.name }) as HTMLImageElement;
}

describe('TrailCard photo', () => {
  it('offers the photo in AVIF at 320 and 640 px', async () => {
    const image = await cardImage();
    const avif = image.closest('picture')?.querySelector('source[type="image/avif"]');

    expect(avif?.getAttribute('srcset')).toBe('/photos/lake-320.avif 320w, /photos/lake-640.avif 640w');
  });

  it('offers the photo in WebP at 320 and 640 px', async () => {
    const image = await cardImage();
    const webp = image.closest('picture')?.querySelector('source[type="image/webp"]');

    expect(webp?.getAttribute('srcset')).toBe('/photos/lake-320.webp 320w, /photos/lake-640.webp 640w');
  });

  it('tells the browser how wide the photo is shown, so it picks the right file', async () => {
    const image = await cardImage();
    const sources = [...(image.closest('picture')?.querySelectorAll('source') ?? [])];

    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source.getAttribute('sizes'))).toBe(true);
  });

  it('never falls back to the full-size PNG', async () => {
    const image = await cardImage();

    expect(image.getAttribute('src')).not.toMatch(/\.png$/);
  });

  it('reserves its space with width and height', async () => {
    const image = await cardImage();

    expect(image.getAttribute('width')).toBeTruthy();
    expect(image.getAttribute('height')).toBeTruthy();
  });

  it('is loaded lazily', async () => {
    const image = await cardImage();

    expect(image.getAttribute('loading')).toBe('lazy');
  });

  it('is decoded off the main thread', async () => {
    const image = await cardImage();

    expect(image.getAttribute('decoding')).toBe('async');
  });
});
