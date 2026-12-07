import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const manifestPath = join(root, 'web/public/manifest.webmanifest');
const manifest = () => JSON.parse(readFileSync(manifestPath, 'utf8'));
const indexHtml = () => readFileSync(join(root, 'web/index.html'), 'utf8');
const icon = (size: string) => manifest().icons.find((entry: { sizes: string }) => entry.sizes === size);

describe('Web app manifest', () => {
  it('exists in web/public', () => {
    expect(existsSync(manifestPath)).toBe(true);
  });

  it('names the app', () => {
    expect(manifest()).toMatchObject({ name: expect.any(String), short_name: expect.any(String) });
  });

  it('starts on the home page', () => {
    expect(manifest().start_url).toBe('/');
  });

  it('opens as a standalone app', () => {
    expect(manifest().display).toBe('standalone');
  });

  it('gives the theme and background colours', () => {
    expect(manifest()).toMatchObject({ theme_color: expect.stringMatching(/^#/), background_color: expect.stringMatching(/^#/) });
  });

  it.each(['192x192', '512x512'])('declares a %s icon that exists', (size) => {
    expect(existsSync(join(root, 'web/public', icon(size).src))).toBe(true);
  });

  it.each(['192x192', '512x512'])('keeps the %s icon under 10 kB', (size) => {
    expect(statSync(join(root, 'web/public', icon(size).src)).size).toBeLessThan(10_000);
  });

  it('is linked from index.html', () => {
    expect(indexHtml()).toMatch(/<link rel="manifest" href="\/manifest\.webmanifest"/);
  });

  it('has its theme colour in index.html', () => {
    expect(indexHtml()).toMatch(/<meta name="theme-color" content="#[0-9a-f]+"/i);
  });
});
