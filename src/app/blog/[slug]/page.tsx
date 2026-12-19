import Image from 'next/image';
import { notFound } from 'next/navigation';
import { articles } from '@/content/articles';
import { QuoteLink, CTA } from '@/components/site/common';
import Link from 'next/link';
import { siteUrl } from '@/config/site';
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  return a
    ? {
        title: a.title,
        description: a.excerpt,
        alternates: { canonical: `/blog/${slug}` },
        openGraph: { type: 'article', title: a.title, description: a.excerpt, images: [a.image] },
      }
    : {};
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) notFound();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    image: siteUrl() + a.image,
    author: { '@type': 'Organization', name: 'Ganga3D' },
    publisher: { '@type': 'Organization', name: 'Ganga3D' },
    mainEntityOfPage: siteUrl() + `/blog/${slug}`,
  };
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/blog">Blog</Link>
            <span>/</span>
            <span>{a.category}</span>
          </div>
          <div className="article-header">
            <p className="eyebrow">{a.category}</p>
            <h1>{a.title}</h1>
            <p className="intro-description">{a.excerpt}</p>
            <div className="article-byline">
              <span>By the Ganga3D team</span>
              <span>Practical printing notes</span>
              <span>{a.minutes} min read</span>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container detail-layout">
          <article className="prose">
            <figure className="detail-photo">
              <Image
                src={a.image}
                alt="3D printing application and process reference"
                width={1000}
                height={650}
                priority
              />
            </figure>
            {a.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p.slice(0, 30)}>{p}</p>
                ))}
              </section>
            ))}
            {a.source && (
              <p className="fine-print">
                Original maker reference:{' '}
                <a href={a.source.url} target="_blank" rel="noopener noreferrer">
                  {a.source.label}
                </a>
                . Follow the creator’s original project documentation.
              </p>
            )}
          </article>
          <aside className="detail-aside">
            <p className="eyebrow">FROM READING TO MAKING</p>
            <h2>Let’s talk about your idea.</h2>
            <p>Share your application and the questions you are working through.</p>
            <QuoteLink />
          </aside>
        </div>
      </section>
      <CTA />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
