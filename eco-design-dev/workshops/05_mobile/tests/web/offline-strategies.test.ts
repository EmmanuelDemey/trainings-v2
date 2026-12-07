import { describe, expect, it, vi } from 'vitest';
import { assetsOf, cacheFirst, networkFirst, trimCache } from '../../web/src/offline/strategies.ts';
import type { CacheLike } from '../../web/src/offline/strategies.ts';

class FakeCache implements CacheLike {
  entries = new Map<string, Response>();

  async match(request: RequestInfo | URL) {
    return this.entries.get(urlOf(request))?.clone();
  }

  async put(request: RequestInfo | URL, response: Response) {
    this.entries.set(urlOf(request), response);
  }

  async keys() {
    return [...this.entries.keys()].map((url) => new Request(url));
  }

  async delete(request: RequestInfo | URL) {
    return this.entries.delete(urlOf(request));
  }
}

const urlOf = (request: RequestInfo | URL) => (request instanceof Request ? request.url : new URL(String(request), ORIGIN).href);

const ORIGIN = 'http://localhost';
const request = (path: string) => new Request(new URL(path, ORIGIN));
const offline = () => vi.fn(async () => Promise.reject(new TypeError('Failed to fetch')));
const serving = (body: string, status = 200) => vi.fn(async () => new Response(body, { status }));

async function cacheWith(entries: Record<string, string>) {
  const cache = new FakeCache();
  for (const [path, body] of Object.entries(entries)) await cache.put(request(path), new Response(body));
  return cache;
}

describe('cacheFirst', () => {
  it('answers from the cache without touching the network', async () => {
    const cache = await cacheWith({ '/assets/app.js': 'cached' });
    const fetcher = serving('fresh');

    await cacheFirst(request('/assets/app.js'), cache, fetcher);

    expect(fetcher).not.toHaveBeenCalled();
  });

  it('answers the cached body', async () => {
    const cache = await cacheWith({ '/assets/app.js': 'cached' });

    const response = await cacheFirst(request('/assets/app.js'), cache, serving('fresh'));

    expect(await response.text()).toBe('cached');
  });

  it('fetches what is not cached yet', async () => {
    const response = await cacheFirst(request('/photos/lake-320.webp'), new FakeCache(), serving('photo'));

    expect(await response.text()).toBe('photo');
  });

  it('keeps what it fetched for the next time', async () => {
    const cache = new FakeCache();

    await cacheFirst(request('/photos/lake-320.webp'), cache, serving('photo'));

    expect(await (await cache.match(request('/photos/lake-320.webp')))?.text()).toBe('photo');
  });

  it('does not keep an error response', async () => {
    const cache = new FakeCache();

    await cacheFirst(request('/photos/missing.webp'), cache, serving('not found', 404));

    expect(cache.entries.size).toBe(0);
  });
});

describe('networkFirst', () => {
  it('answers the fresh response when the network answers', async () => {
    const cache = await cacheWith({ '/api/trails/5': 'old' });

    const response = await networkFirst(request('/api/trails/5'), cache, serving('fresh'));

    expect(await response.text()).toBe('fresh');
  });

  it('refreshes the cache with the fresh response', async () => {
    const cache = await cacheWith({ '/api/trails/5': 'old' });

    await networkFirst(request('/api/trails/5'), cache, serving('fresh'));

    expect(await (await cache.match(request('/api/trails/5')))?.text()).toBe('fresh');
  });

  it('falls back to the cache when the network fails', async () => {
    const cache = await cacheWith({ '/api/trails/5': 'old' });

    const response = await networkFirst(request('/api/trails/5'), cache, offline());

    expect(await response.text()).toBe('old');
  });

  it('fails when the network fails and nothing is cached', async () => {
    await expect(networkFirst(request('/api/trails/5'), new FakeCache(), offline())).rejects.toThrow();
  });
});

describe('trimCache', () => {
  it('keeps at most the number of entries asked', async () => {
    const cache = await cacheWith({ '/photos/a.webp': 'a', '/photos/b.webp': 'b', '/photos/c.webp': 'c' });

    await trimCache(cache, 2);

    expect(cache.entries.size).toBe(2);
  });

  it('removes the oldest entries first', async () => {
    const cache = await cacheWith({ '/photos/a.webp': 'a', '/photos/b.webp': 'b', '/photos/c.webp': 'c' });

    await trimCache(cache, 2);

    expect([...cache.entries.keys()]).toEqual([`${ORIGIN}/photos/b.webp`, `${ORIGIN}/photos/c.webp`]);
  });

  it('leaves a cache under the limit untouched', async () => {
    const cache = await cacheWith({ '/photos/a.webp': 'a' });

    await trimCache(cache, 2);

    expect(cache.entries.size).toBe(1);
  });
});

describe('assetsOf', () => {
  const html = `<!doctype html><html><head>
    <link rel="manifest" href="/manifest.webmanifest" />
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-def.css">
    <link rel="preconnect" href="https://example.com" />
  </head><body><div id="app"></div></body></html>`;

  it('lists the local files the page loads', () => {
    expect(assetsOf(html)).toEqual(['/manifest.webmanifest', '/assets/index-abc.js', '/assets/index-def.css']);
  });
});
