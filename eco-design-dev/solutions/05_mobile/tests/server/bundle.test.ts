import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { build } from 'vite';

const outDir = mkdtempSync(join(tmpdir(), 'trailhead-build-'));

beforeAll(async () => {
  await build({ configFile: join(process.cwd(), 'vite.config.ts'), logLevel: 'silent', build: { outDir, emptyOutDir: true } });
}, 60_000);

afterAll(() => {
  rmSync(outDir, { recursive: true, force: true });
});

describe('Production build', () => {
  it('splits the JavaScript into several chunks', () => {
    const chunks = readdirSync(join(outDir, 'assets')).filter((file) => file.endsWith('.js'));

    expect(chunks.length).toBeGreaterThan(1);
  });

  it('ships a service worker at the root of the site', () => {
    expect(existsSync(join(outDir, 'sw.js'))).toBe(true);
  });

  it('ships a service worker that imports no other file', () => {
    expect(readFileSync(join(outDir, 'sw.js'), 'utf8')).not.toMatch(/^\s*import\s/m);
  });

  it('ships the web app manifest', () => {
    expect(existsSync(join(outDir, 'manifest.webmanifest'))).toBe(true);
  });
});
