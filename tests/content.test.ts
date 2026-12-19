import { it, expect } from 'vitest';
import { access } from 'node:fs/promises';
import { products, services, studies, gallery } from '@/content/catalog';
import { articles } from '@/content/articles';
import { analyticsUrl } from '@/lib/analytics-url';
it('all content images exist locally and collection slugs are unique', async () => {
  for (const collection of [products, services, studies, articles])
    expect(new Set(collection.map((x) => x.slug)).size).toBe(collection.length);
  for (const item of [...products, ...services, ...studies, ...gallery, ...articles])
    await expect(access('public' + item.image)).resolves.toBeUndefined();
});
it('drops query/hash and unknown paths from measurement URLs', () => {
  expect(analyticsUrl('https://ganga.example/quote?email=private@example.com#secret')).toBe(
    'https://ganga.example/quote',
  );
  expect(analyticsUrl('https://ganga.example/customer-private-information')).toBe(
    'https://ganga.example/404',
  );
});
