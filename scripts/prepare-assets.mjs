import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = fileURLToPath(new URL('../../client-data/', import.meta.url));
const output = fileURLToPath(new URL('../public/', import.meta.url));
await Promise.all(['img', 'fleet'].map(folder => mkdir(join(output, folder), { recursive: true })));
const images = await readdir(join(source, 'img'));
await Promise.all(images.filter(name => /^(cat-|team\.jpg|favicon\.png|qd-logo\.svg)/.test(name))
  .map(name => copyFile(join(source, 'img', name), join(output, 'img', name))));
const logo = await readFile(join(source, 'img', 'qd-logo.svg'), 'utf8');
await writeFile(join(output, 'img', 'qd-logo-white.svg'), logo
  .replace(/<rect class="fil[01]"[^>]*\/>/g, '')
  .replace('viewBox="0 0 9118 3766"', 'viewBox="690 430 7720 2900"')
  .replace(/#fefefe/gi, '#EFE9E1'));

for (const file of await readdir(join(source, 'fleet'))) {
  const name = file.replace(/\.[^.]+$/, '');
  await Promise.all([800, 1600].map(width => sharp(join(source, 'fleet', file))
    .rotate().resize({ width }).webp({ quality: 82 }).toFile(join(output, 'fleet', `${name}-${width}.webp`))));
}
