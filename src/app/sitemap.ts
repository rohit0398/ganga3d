import type { MetadataRoute } from 'next';
import { siteUrl } from '@/config/site';
import { services, products, studies } from '@/content/catalog';
import { articles } from '@/content/articles';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '',
    '/about',
    '/services',
    '/products',
    '/case-studies',
    '/gallery',
    '/blog',
    '/contact',
    '/quote',
    '/privacy',
    '/terms',
    ...services.map((x) => `/services/${x.slug}`),
    ...products.map((x) => `/products/${x.slug}`),
    ...studies.map((x) => `/case-studies/${x.slug}`),
    ...articles.map((x) => `/blog/${x.slug}`),
  ].map((path) => ({
    url: siteUrl() + path,
    changeFrequency: path === '' ? 'monthly' : 'yearly',
    priority: path === '' ? 1 : 0.6,
  }));
}
