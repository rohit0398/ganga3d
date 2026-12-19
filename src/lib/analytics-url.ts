import { products, services, studies } from '@/content/catalog';
import { articles } from '@/content/articles';
const paths = new Set([
  '/',
  '/about',
  '/services',
  '/products',
  '/gallery',
  '/case-studies',
  '/blog',
  '/contact',
  '/quote',
  '/thank-you',
  '/privacy',
  '/terms',
  ...products.map((p) => `/products/${p.slug}`),
  ...services.map((p) => `/services/${p.slug}`),
  ...studies.map((p) => `/case-studies/${p.slug}`),
  ...articles.map((p) => `/blog/${p.slug}`),
]);
export function analyticsUrl(raw: string) {
  const url = new URL(raw);
  url.search = '';
  url.hash = '';
  if (!paths.has(url.pathname)) url.pathname = '/404';
  return url.toString();
}
