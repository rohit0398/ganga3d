import type { Metadata } from 'next';
import '@fontsource-variable/source-sans-3';
import './globals.css';
import { Header } from '@/components/site/header';
import { Footer } from '@/components/site/common';
import { SiteAnalytics } from '@/components/site/analytics';
import { site, siteUrl, isPublicProduction } from '@/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Ganga3D — 3D printing, printers & materials in Ludhiana',
    template: '%s | Ganga3D',
  },
  description: site.description,
  robots: isPublicProduction() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_IN',
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    url: siteUrl(),
    telephone: site.phones[0].href.replace('tel:', ''),
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1201/1, Janta Nagar, Bhagwan Chowk',
      addressLocality: 'Ludhiana',
      addressRegion: 'Punjab',
      addressCountry: 'IN',
    },
  };
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <SiteAnalytics
          enabled={isPublicProduction() && process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true'}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
