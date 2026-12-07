import { readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export type Budget = { maxJsKb: number; maxCssKb: number; maxImagesKb: number; maxTotalKb: number; maxFiles: number };

export type BudgetResult = { ok: boolean; lines: string[] };

const KEYS = ['maxJsKb', 'maxCssKb', 'maxImagesKb', 'maxTotalKb', 'maxFiles'];
const IMAGES = new Set(['.avif', '.webp', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico']);

function sizesOf(distDir: string) {
  const files = readdirSync(distDir, { recursive: true, encoding: 'utf8' })
    .map((file) => join(distDir, file))
    .filter((path) => statSync(path).isFile())
    .map((path) => ({ ext: extname(path).toLowerCase(), kb: statSync(path).size / 1024 }));
  const sum = (keep: (ext: string) => boolean) => files.filter(({ ext }) => keep(ext)).reduce((total, { kb }) => total + kb, 0);
  return {
    js: sum((ext) => ext === '.js' || ext === '.mjs'),
    css: sum((ext) => ext === '.css'),
    images: sum((ext) => IMAGES.has(ext)),
    total: sum(() => true),
    files: files.length,
  };
}

export function checkBundle(distDir: string, budget: Budget): BudgetResult {
  const unknown = Object.keys(budget).filter((key) => !KEYS.includes(key));
  if (unknown.length) throw new Error(`Unknown budget key(s): ${unknown.join(', ')}`);

  const sizes = sizesOf(distDir);
  const checks = [
    { label: 'JS', actual: sizes.js, max: budget.maxJsKb, unit: ' kB' },
    { label: 'CSS', actual: sizes.css, max: budget.maxCssKb, unit: ' kB' },
    { label: 'Images', actual: sizes.images, max: budget.maxImagesKb, unit: ' kB' },
    { label: 'Total', actual: sizes.total, max: budget.maxTotalKb, unit: ' kB' },
    { label: 'Files', actual: sizes.files, max: budget.maxFiles, unit: '' },
  ];
  const format = (value: number, unit: string) => (unit ? `${value.toFixed(1)}${unit}` : String(value));
  const lines = checks.map(({ label, actual, max, unit }) => {
    const verdict = actual > max ? `over by ${format(actual - max, unit)}` : 'ok';
    return `${label.padEnd(7)} ${format(actual, unit).padStart(9)} / ${format(max, unit).padStart(9)}  ${verdict}`;
  });
  return { ok: checks.every(({ actual, max }) => actual <= max), lines };
}
