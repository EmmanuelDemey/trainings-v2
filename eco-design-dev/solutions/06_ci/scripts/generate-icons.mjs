import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const iconsDir = fileURLToPath(new URL('../web/public/icons', import.meta.url));

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#1f4a28"/>
  <polygon points="56,392 200,168 272,280 320,216 456,392" fill="#f6f1e7"/>
  <polygon points="200,168 236,224 214,248 190,214 164,236" fill="#1f4a28" opacity="0.35"/>
  <circle cx="368" cy="140" r="40" fill="#e8c766"/>
</svg>`;

await mkdir(iconsDir, { recursive: true });
for (const size of [192, 512]) {
  await sharp(Buffer.from(icon)).resize(size, size).png({ palette: true, colours: 16, compressionLevel: 9 }).toFile(join(iconsDir, `icon-${size}.png`));
}
console.log(`Icons written to ${iconsDir}.`);
