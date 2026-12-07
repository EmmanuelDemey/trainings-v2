export type CacheLike = Pick<Cache, 'match' | 'put' | 'keys' | 'delete'>;

export type Fetcher = (request: Request) => Promise<Response>;

export async function cacheFirst(request: Request, cache: CacheLike, fetcher: Fetcher): Promise<Response> {
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetcher(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

export async function networkFirst(request: Request, cache: CacheLike, fetcher: Fetcher): Promise<Response> {
  try {
    const response = await fetcher(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

export async function trimCache(cache: CacheLike, maxEntries: number): Promise<void> {
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - maxEntries))) await cache.delete(key);
}

export function assetsOf(html: string): string[] {
  const urls = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"[^>]*>/g)]
    .filter(([tag]) => !/rel="(?:preconnect|dns-prefetch|icon)"/.test(tag))
    .map(([, url]) => url);
  return urls.filter((url) => url.startsWith('/') && !url.startsWith('//'));
}
