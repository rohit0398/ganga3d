import { mkdir, writeFile } from 'node:fs/promises';
const base = 'https://shapetechsolutions.in/wp-content/uploads/';
const assets = {
  'hero.jpg': '2025/03/pexels-jakubzerdzicki-19583512C-scaled.jpg',
  'printing.jpg': '2024/08/pexels-fox-1004-58267-17716911-1209x1536.jpg',
  'form4.jpeg': '2024/08/Screenshot_18-8-2024_19192_.jpeg',
  'artish300.jpg': '2025/02/A300pro_front.30.jpg',
  'artish700.jpg': '2025/03/Go3D3415_c.jpg',
  'bx1200.jpg': '2025/03/Go3D-1200_c_c2.jpg',
  'peel3.png': '2025/02/peel3-e1742726233121.png',
  'end-use.png': '2025/01/end-use-parts.png',
  'jigs.png': '2025/01/Jigs-fixtures.png',
  'engineering.png': '2025/01/tower-cap.png',
  'resin.png': '2025/01/optimized_for_web_jpeg-formlabs_form_4_2024_054.png',
};
await mkdir('public/images', { recursive: true });
for (const [name, path] of Object.entries(assets)) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Asset ${name}: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(`public/images/${name}`, bytes);
  console.log(`${name}: ${bytes.length} bytes`);
}
await writeFile(
  'docs/asset-sources.json',
  JSON.stringify(
    Object.fromEntries(
      Object.entries(assets).map(([name, path]) => [
        name,
        {
          source: base + path,
          permission: 'Client website reuse authorized by user; preserve supplier/stock provenance',
          fetched: '2026-12-18',
        },
      ]),
    ),
    null,
    2,
  ),
);
