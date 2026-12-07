import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { build } from 'vite';
import { checkBundle } from '../../scripts/bundle-budget.ts';
import type { Budget } from '../../scripts/bundle-budget.ts';

const KB = 1024;
const folders: string[] = [];

function fakeDist(files: Record<string, number>) {
  const dir = mkdtempSync(join(tmpdir(), 'trailhead-budget-'));
  folders.push(dir);
  for (const [path, bytes] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), Buffer.alloc(bytes));
  }
  return dir;
}

afterAll(() => {
  for (const dir of folders) rmSync(dir, { recursive: true, force: true });
});

const dist = () =>
  fakeDist({
    'index.html': 1 * KB,
    'sw.js': 1 * KB,
    'assets/index-a1.js': 3 * KB,
    'assets/index-b2.css': 2 * KB,
    'photos/lake-320.avif': 4 * KB,
    'icons/icon-192.png': 1 * KB,
  });

const roomy: Budget = { maxJsKb: 10, maxCssKb: 10, maxImagesKb: 10, maxTotalKb: 20, maxFiles: 10 };

describe('checkBundle', () => {
  it('passes a build within every limit', () => {
    expect(checkBundle(dist(), roomy).ok).toBe(true);
  });

  it('fails a build with too much JavaScript', () => {
    expect(checkBundle(dist(), { ...roomy, maxJsKb: 3 }).ok).toBe(false);
  });

  it('says by how much the JavaScript is over budget', () => {
    expect(checkBundle(dist(), { ...roomy, maxJsKb: 3 }).lines.join('\n')).toMatch(/JS.*over by 1\.0 kB/);
  });

  it('counts the CSS', () => {
    expect(checkBundle(dist(), { ...roomy, maxCssKb: 1.5 }).lines.join('\n')).toMatch(/CSS.*over by 0\.5 kB/);
  });

  it('counts the images', () => {
    expect(checkBundle(dist(), { ...roomy, maxImagesKb: 4 }).lines.join('\n')).toMatch(/Images.*over by 1\.0 kB/);
  });

  it('counts every file in the total', () => {
    expect(checkBundle(dist(), { ...roomy, maxTotalKb: 10 }).lines.join('\n')).toMatch(/Total.*over by 2\.0 kB/);
  });

  it('counts the files', () => {
    expect(checkBundle(dist(), { ...roomy, maxFiles: 4 }).lines.join('\n')).toMatch(/Files.*over by 2\b/);
  });

  it('rejects an unknown budget key', () => {
    expect(() => checkBundle(dist(), { ...roomy, maxFontsKb: 10 } as Budget)).toThrow(/maxFontsKb/);
  });
});

describe('The budget of Trailhead', () => {
  const budget = () => JSON.parse(readFileSync(join(process.cwd(), 'budget.json'), 'utf8')) as Budget;

  it('sets a limit for JS, CSS, images, the total and the number of files', () => {
    expect(Object.keys(budget()).sort()).toEqual(['maxCssKb', 'maxFiles', 'maxImagesKb', 'maxJsKb', 'maxTotalKb']);
  });

  it('is met by the production build', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'trailhead-build-'));
    folders.push(outDir);
    vi.stubEnv('NODE_ENV', 'production');
    try {
      await build({ configFile: join(process.cwd(), 'vite.config.ts'), logLevel: 'silent', build: { outDir, emptyOutDir: true } });
    } finally {
      vi.unstubAllEnvs();
    }

    const result = checkBundle(outDir, budget());

    expect(result.lines.filter((line) => line.includes('over by'))).toEqual([]);
  }, 60_000);
});
