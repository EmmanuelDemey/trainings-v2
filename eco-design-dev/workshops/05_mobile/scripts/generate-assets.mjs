import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const photosDir = fileURLToPath(new URL('../web/public/photos', import.meta.url));

export const PHOTOS = [
  { name: 'lake', hue: 205, seed: 1, water: true },
  { name: 'ridge', hue: 25, seed: 2 },
  { name: 'gorge', hue: 165, seed: 3, water: true },
  { name: 'waterfall', hue: 190, seed: 4, water: true },
  { name: 'pass', hue: 230, seed: 5 },
  { name: 'forest', hue: 120, seed: 6, trees: true },
  { name: 'peak', hue: 260, seed: 7 },
  { name: 'valley', hue: 95, seed: 8, trees: true },
  { name: 'cliffs', hue: 35, seed: 9, water: true },
  { name: 'plateau', hue: 55, seed: 10 },
  { name: 'meadows', hue: 80, seed: 11, trees: true },
  { name: 'canyon', hue: 12, seed: 12 },
];

const PHOTO = { width: 1600, height: 1067, sizes: [320, 640] };
const HERO = { width: 2400, height: 900, sizes: [1200] };

function prng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hsl = (h, s, l) => `hsl(${Math.round(h)} ${s}% ${l}%)`;

function ridge(random, width, height, base, amplitude, steps) {
  const points = [`0,${height}`];
  let y = base;
  for (let i = 0; i <= steps; i++) {
    y = Math.min(height, Math.max(base - amplitude, y + (random() - 0.5) * amplitude * 0.9));
    points.push(`${Math.round((i / steps) * width)},${Math.round(y)}`);
  }
  points.push(`${width},${height}`);
  return points.join(' ');
}

function landscapeSvg(width, height, { hue, seed, water, trees }) {
  const random = prng(seed * 7919);
  const layers = [0.45, 0.58, 0.7, 0.82].map((level, index) => {
    const fill = hsl(hue + index * 8, 25 + index * 8, 62 - index * 12);
    return `<polygon points="${ridge(random, width, height, height * level, height * (0.32 - index * 0.06), 12 + index * 10)}" fill="${fill}"/>`;
  });
  const sunX = Math.round(width * (0.2 + random() * 0.6));
  const sunY = Math.round(height * (0.12 + random() * 0.15));
  const lake = water
    ? `<ellipse cx="${Math.round(width * (0.3 + random() * 0.4))}" cy="${Math.round(height * 0.9)}" rx="${Math.round(width * 0.3)}" ry="${Math.round(height * 0.06)}" fill="${hsl(hue + 10, 60, 55)}" opacity="0.85"/>`
    : '';
  const forest = trees
    ? Array.from({ length: 40 }, () => {
        const x = Math.round(random() * width);
        const y = Math.round(height * (0.78 + random() * 0.2));
        const size = Math.round(height * (0.04 + random() * 0.05));
        return `<polygon points="${x},${y - size * 2} ${x - size},${y} ${x + size},${y}" fill="${hsl(hue + 20, 45, 22)}"/>`;
      }).join('')
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${hsl(hue + 180, 55, 72)}"/><stop offset="1" stop-color="${hsl(hue + 150, 50, 90)}"/>
  </linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#sky)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${Math.round(height * 0.07)}" fill="${hsl(45, 95, 85)}"/>
  ${layers.join('\n  ')}
  ${lake}
  ${forest}
</svg>`;
}

function grain(width, height, amount, seed) {
  const pixels = Buffer.alloc(width * height * 3);
  let state = seed;
  for (let i = 0; i < pixels.length; i++) {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    pixels[i] = 128 + ((state >> 16) % amount) - amount / 2;
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

async function picture(width, height, options) {
  return sharp(Buffer.from(landscapeSvg(width, height, options)))
    .composite([{ input: await grain(width, height, 2, options.seed * 1009 + 17), blend: 'overlay' }])
    .png()
    .toBuffer();
}

async function write(name, { width, height, sizes }, options) {
  const base = await picture(width, height, options);
  for (const size of sizes) {
    await sharp(base).resize(size).avif({ quality: 50 }).toFile(join(photosDir, `${name}-${size}.avif`));
    await sharp(base).resize(size).webp({ quality: 70 }).toFile(join(photosDir, `${name}-${size}.webp`));
  }
}

await mkdir(photosDir, { recursive: true });
await write('hero', HERO, { hue: 210, seed: 42, water: true, trees: true });
for (const photo of PHOTOS) await write(photo.name, PHOTO, photo);
console.log(`Photos written to ${photosDir}.`);
