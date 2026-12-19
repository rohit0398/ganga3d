import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const origin = process.argv[2] || 'http://127.0.0.1:3000';
const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => new URL(x[1]).pathname);
assert.ok(paths.length >= 27, 'Expected full content route set');
const images = new Set();
for (const path of paths) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.match(html, /<h1[\s>]/, `Missing heading ${path}`);
  assert.match(html, /<title>/, `Missing metadata ${path}`);
  for (const match of html.matchAll(/src="([^"<>]+)"/g)) {
    const src = match[1].replace(/&amp;/g, '&');
    if (src.startsWith('/images/') || src.startsWith('/_next/image')) images.add(src);
  }
}
for (const image of images) {
  const response = await fetch(new URL(image, origin));
  assert.equal(response.status, 200, `Image ${image}`);
}
assert.equal((await fetch(origin + '/does-not-exist')).status, 404);
assert.equal((await fetch(origin + '/api/jobs/notifications')).status, 404);
assert.equal((await fetch(origin + '/api/jobs/cleanup')).status, 404);
assert.equal((await fetch(origin + '/api/ops')).status, 401);
assert.equal((await fetch(origin + '/api/leads')).status, 405);
const send = (body) =>
  fetch(origin + '/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify(body),
  });
assert.equal((await send({})).status, 422);
assert.equal((await send({ message: 'a'.repeat(40000) })).status, 413);
const data = {
  submissionId: randomUUID(),
  type: 'contact',
  name: 'Local smoke test',
  email: 'smoke@example.com',
  message: 'A local verification enquiry for a test component.',
  consent: true,
};
const first = await send(data);
assert.equal(first.status, 201);
const saved = await first.json();
assert.equal(saved.local, true, 'Smoke writes must remain local');
const duplicate = await send(data);
assert.equal(duplicate.status, 200);
assert.equal((await duplicate.json()).receipt, saved.receipt);
assert.equal(
  (await send({ ...data, message: 'A changed enquiry with an existing submission key.' })).status,
  409,
);
console.log(
  `Verified ${paths.length} content routes, ${images.size} image responses, removed job routes, operations protection, validation, size limits and idempotent local receipt.`,
);
