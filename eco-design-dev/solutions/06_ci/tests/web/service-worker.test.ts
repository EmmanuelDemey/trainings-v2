import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registerServiceWorker } from '../../web/src/offline/register.ts';

const fakeNavigator = () => ({ serviceWorker: { register: vi.fn(async () => ({}) as ServiceWorkerRegistration) } });

describe('registerServiceWorker', () => {
  it('registers /sw.js in production', () => {
    const navigator = fakeNavigator();

    registerServiceWorker({ navigator, production: true });

    expect(navigator.serviceWorker.register).toHaveBeenCalledWith('/sw.js');
  });

  it('registers nothing in development', () => {
    const navigator = fakeNavigator();

    registerServiceWorker({ navigator, production: false });

    expect(navigator.serviceWorker.register).not.toHaveBeenCalled();
  });

  it('does nothing in a browser without service workers', () => {
    expect(() => registerServiceWorker({ navigator: {}, production: true })).not.toThrow();
  });

  it('is called by the entry point of the app', () => {
    expect(readFileSync(join(process.cwd(), 'web/src/main.ts'), 'utf8')).toMatch(/registerServiceWorker\(/);
  });
});
