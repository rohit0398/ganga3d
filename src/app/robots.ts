import type { MetadataRoute } from 'next';
import { siteUrl, isPublicProduction } from '@/config/site';
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: isPublicProduction() ? '/' : undefined,
      disallow: isPublicProduction() ? ['/api/', '/thank-you'] : ['/'],
    },
    sitemap: isPublicProduction() ? siteUrl() + '/sitemap.xml' : undefined,
  };
}
