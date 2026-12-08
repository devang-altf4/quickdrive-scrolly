import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const output = fileURLToPath(new URL('../public/film/', import.meta.url));
const chapterStarts = [0, 38, 76, 114, 152];
const count = 190;
const variants = { landscape: { w: 1600, h: 900 }, portrait: { w: 720, h: 1280 } };

// The continuous perspective grid makes progress and reverse scrubbing visible.
function plate(index, portrait) {
  const progress = index / (count - 1);
  const chapter = Math.floor(index / 38) + 1;
  const width = portrait ? 506.25 : 1600;
  const origin = (1600 - width) / 2;
  const horizon = 470 - Math.sin(progress * Math.PI) * 125;
  const center = 800 + Math.sin(progress * Math.PI * 2) * 76;
  const rays = Array.from({ length: 25 }, (_, line) =>
    `<path d="M${center} ${horizon} L${(line - 12) * 168 + 800} 900"/>`).join('');
  const grid = Array.from({ length: 18 }, (_, line) => {
    const depth = ((line + progress * 42) % 18) / 18;
    const y = horizon + (900 - horizon) * depth ** 2;
    return `<path d="M0 ${y} H1600" opacity="${0.18 + depth * 0.65}"/>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="900" viewBox="${origin} 0 ${width} 900">
  <defs>
    <linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#151516"/><stop offset=".65" stop-color="#493320"/><stop offset="1" stop-color="#151516"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ea8915" stop-opacity=".48"/><stop offset="1" stop-color="#ea8915" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#sky)" d="M0 0H1600V900H0z"/>
  <ellipse cx="${center}" cy="${horizon - 42}" rx="625" ry="325" fill="url(#glow)"/>
  <path fill="#171615" d="M0 ${horizon}H1600V900H0z"/>
  <g fill="none" stroke="#775538" stroke-width="1">${rays}${grid}</g>
  <path d="M0 ${horizon}H1600" stroke="#ea8915" stroke-opacity=".6"/>
  <circle cx="${center}" cy="${horizon - 35}" r="19" fill="none" stroke="#ea8915" stroke-opacity=".7"/>
  <g fill="#efe9e1" fill-opacity=".68" font-family="sans-serif" text-anchor="middle">
    <text x="800" y="178" font-size="13" letter-spacing="5">PLACEHOLDER FILM</text>
    <text x="800" y="203" font-size="12" letter-spacing="3">0${chapter} / ${String(index + 1).padStart(4, '0')}</text>
  </g>
  </svg>`);
}

const manifest = { poster: '/film/poster.webp' };
for (const [name, { w, h }] of Object.entries(variants)) {
  const folder = join(output, name);
  await mkdir(folder, { recursive: true });
  manifest[name] = { count, w, h, chapterStarts };
  for (let start = 0; start < count; start += 8) {
    await Promise.all(Array.from({ length: Math.min(8, count - start) }, (_, offset) => {
      const index = start + offset;
      const file = `f_${String(index + 1).padStart(4, '0')}.webp`;
      return sharp(plate(index, name === 'portrait')).resize(w, h, { fit: 'fill' })
        .webp({ quality: 72 }).toFile(join(folder, file));
    }));
  }
}
await copyFile(join(output, 'landscape', 'f_0001.webp'), join(output, 'poster.webp'));
await writeFile(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
