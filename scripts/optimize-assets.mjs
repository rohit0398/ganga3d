import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
for (const file of (await readdir('public/images')).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  await sharp(`public/images/${file}`)
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(`public/images/${file.replace(/\.[^.]+$/, '.webp')}`);
}
console.log('Optimized local source assets.');
