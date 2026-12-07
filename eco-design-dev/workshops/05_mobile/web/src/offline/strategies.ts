export type CacheLike = Pick<Cache, 'match' | 'put' | 'keys' | 'delete'>;

export type Fetcher = (request: Request) => Promise<Response>;

export async function cacheFirst(request: Request, cache: CacheLike, fetcher: Fetcher): Promise<Response> {
  throw new Error('TODO workshop 05');
}

export async function networkFirst(request: Request, cache: CacheLike, fetcher: Fetcher): Promise<Response> {
  throw new Error('TODO workshop 05');
}

export async function trimCache(cache: CacheLike, maxEntries: number): Promise<void> {
  throw new Error('TODO workshop 05');
}

export function assetsOf(html: string): string[] {
  throw new Error('TODO workshop 05');
}
