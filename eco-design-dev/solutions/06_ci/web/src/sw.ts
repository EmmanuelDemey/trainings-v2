import { assetsOf, cacheFirst, networkFirst, trimCache } from './offline/strategies.ts';

type ExtendableEvent = Event & { waitUntil(promise: Promise<unknown>): void };
type FetchEvent = ExtendableEvent & { request: Request; respondWith(response: Promise<Response>): void };
type Worker = {
  addEventListener(type: 'install' | 'activate', listener: (event: ExtendableEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: FetchEvent) => void): void;
  skipWaiting(): Promise<void>;
  clients: { claim(): Promise<void> };
  location: Location;
};

const worker = self as unknown as Worker;

const VERSION = 'v1';
const STATIC = `trailhead-static-${VERSION}`;
const API = `trailhead-api-${VERSION}`;
const PHOTOS = `trailhead-photos-${VERSION}`;
const MAX_PHOTOS = 60;
const SHELL = '/';

async function precache() {
  const cache = await caches.open(STATIC);
  const shell = await fetch(SHELL);
  await cache.put(SHELL, shell.clone());
  await cache.addAll(assetsOf(await shell.text()));
}

async function removeOldCaches() {
  const current = [STATIC, API, PHOTOS];
  for (const name of await caches.keys()) {
    if (!current.includes(name)) await caches.delete(name);
  }
}

async function photo(request: Request) {
  const cache = await caches.open(PHOTOS);
  const response = await cacheFirst(request, cache, fetch);
  await trimCache(cache, MAX_PHOTOS);
  return response;
}

async function route(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.mode === 'navigate') return networkFirst(new Request(SHELL), await caches.open(STATIC), () => fetch(request));
  if (pathname.startsWith('/api/')) return networkFirst(request, await caches.open(API), fetch);
  if (pathname.startsWith('/photos/')) return photo(request);
  return cacheFirst(request, await caches.open(STATIC), fetch);
}

worker.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => worker.skipWaiting()));
});

worker.addEventListener('activate', (event) => {
  event.waitUntil(removeOldCaches().then(() => worker.clients.claim()));
});

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== worker.location.origin) return;
  event.respondWith(route(request));
});
