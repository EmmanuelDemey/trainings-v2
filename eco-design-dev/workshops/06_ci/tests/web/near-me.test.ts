import { describe, expect, it, vi } from 'vitest';
import { fireEvent } from '@testing-library/vue';
import NearMePage from '../../web/src/pages/NearMePage.vue';
import { trails } from './fixtures.ts';
import { renderPage } from './render.ts';

type Position = { latitude: number; longitude: number };

function stubGeolocation(position?: Position) {
  const geolocation = {
    getCurrentPosition: vi.fn((success: PositionCallback, failure?: PositionErrorCallback | null, _options?: PositionOptions) => {
      if (position) success({ coords: position } as GeolocationPosition);
      else failure?.({ code: 1, message: 'User denied Geolocation' } as GeolocationPositionError);
    }),
    watchPosition: vi.fn(() => 1),
    clearWatch: vi.fn(),
  };
  Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
  return {
    ...geolocation,
    [Symbol.dispose]() {
      Reflect.deleteProperty(navigator, 'geolocation');
    },
  };
}

const serveTrails = () => vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ items: trails, total: trails.length }));

const annecy = { latitude: 45.9, longitude: 6.13 };

async function locate() {
  const page = await renderPage(NearMePage);
  await fireEvent.click(await page.findByRole('button', { name: 'Find trails near me' }));
  return page;
}

describe('NearMePage, before the user asks', () => {
  it('does not ask for the position when the page opens', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await renderPage(NearMePage);

    expect([...geolocation.getCurrentPosition.mock.calls, ...geolocation.watchPosition.mock.calls]).toEqual([]);
  });

  it('offers a button to find the trails nearby', async () => {
    using _geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    const { findByRole } = await renderPage(NearMePage);

    expect(await findByRole('button', { name: 'Find trails near me' })).toBeTruthy();
  });
});

describe('NearMePage, when the user clicks "Find trails near me"', () => {
  it('asks for the position once', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await locate();

    expect(geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it('never watches the position', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await locate();

    expect(geolocation.watchPosition).not.toHaveBeenCalled();
  });

  it('does not ask for the GPS precision', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await locate();

    expect(geolocation.getCurrentPosition.mock.calls[0][2]).toMatchObject({ enableHighAccuracy: false });
  });

  it('accepts a position the device already knows, up to 10 minutes old', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await locate();

    expect(geolocation.getCurrentPosition.mock.calls[0][2]).toMatchObject({ maximumAge: 600_000 });
  });

  it('gives up after a timeout', async () => {
    using geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    await locate();

    expect(geolocation.getCurrentPosition.mock.calls[0][2]).toMatchObject({ timeout: expect.any(Number) });
  });

  it('asks the API for the 12 trails nearest to the position', async () => {
    using _geolocation = stubGeolocation(annecy);
    using fetch = serveTrails();
    const { findAllByRole } = await locate();
    await findAllByRole('article');

    const url = new URL(String(fetch.mock.calls[0][0]), 'http://localhost');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ near: '45.9,6.13', limit: '12' });
  });

  it('lists the trails nearby', async () => {
    using _geolocation = stubGeolocation(annecy);
    using _fetch = serveTrails();
    const { findAllByRole } = await locate();

    expect(await findAllByRole('article')).toHaveLength(trails.length);
  });

  it('tells the user when the position is refused', async () => {
    using _geolocation = stubGeolocation();
    using _fetch = serveTrails();
    const { findByRole } = await locate();

    expect((await findByRole('alert')).textContent).toMatch(/position/);
  });
});
