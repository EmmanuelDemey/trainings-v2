import { describe, expect, it, vi } from 'vitest';
import { fireEvent } from '@testing-library/vue';
import TrailPage from '../../web/src/pages/TrailPage.vue';
import { lakeTrailDetail } from './fixtures.ts';
import { renderPage } from './render.ts';

const serveTrail = () => vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(lakeTrailDetail));

async function renderTrail() {
  const page = await renderPage(TrailPage, { id: String(lakeTrailDetail.id) });
  await page.findByRole('heading', { level: 1, name: lakeTrailDetail.name });
  return page;
}

describe('TrailPage, before the user asks for anything', () => {
  it('loads no third-party iframe', async () => {
    using _fetch = serveTrail();
    const { container } = await renderTrail();

    expect(container.querySelectorAll('iframe')).toHaveLength(0);
  });

  it('offers a button to show the map', async () => {
    using _fetch = serveTrail();
    const { getByRole } = await renderTrail();

    expect(getByRole('button', { name: 'Show the map' })).toBeTruthy();
  });

  it('shows the video as a local poster', async () => {
    using _fetch = serveTrail();
    const { getByRole } = await renderTrail();

    expect(getByRole('img', { name: /video/i }).getAttribute('src')).toMatch(/^\/photos\//);
  });

  it('offers a button to play the video', async () => {
    using _fetch = serveTrail();
    const { getByRole } = await renderTrail();

    expect(getByRole('button', { name: 'Play the video' })).toBeTruthy();
  });
});

describe('TrailPage, on demand', () => {
  it('loads the OpenStreetMap iframe when the user clicks "Show the map"', async () => {
    using _fetch = serveTrail();
    const { getByRole, findByTitle } = await renderTrail();

    await fireEvent.click(getByRole('button', { name: 'Show the map' }));

    expect((await findByTitle('Map of the trail')).getAttribute('src')).toContain('openstreetmap.org');
  });

  it('loads the video player when the user clicks "Play the video"', async () => {
    using _fetch = serveTrail();
    const { getByRole, findByTitle } = await renderTrail();

    await fireEvent.click(getByRole('button', { name: 'Play the video' }));

    expect((await findByTitle('Video of the trail')).getAttribute('src')).toContain('youtube-nocookie.com/embed/aqz-KE-bpKQ');
  });
});
