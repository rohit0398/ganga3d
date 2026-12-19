import Image from 'next/image';
import { notFound } from 'next/navigation';
import { services } from '@/content/catalog';
import { PageIntro, QuoteLink, CTA, CheckList } from '@/components/site/common';
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  return service
    ? {
        title: service.name,
        description: service.description,
        alternates: { canonical: `/services/${slug}` },
      }
    : {};
}
export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
  return (
    <>
      <PageIntro eyebrow={s.name} title={s.short} text={s.description} />
      <section className="section">
        <div className="container detail-layout">
          <article className="prose">
            <figure className="detail-photo">
              <Image
                src={s.image}
                alt={`${s.name} application example`}
                width={1000}
                height={700}
              />
            </figure>
            <h2>Where it can help</h2>
            <CheckList items={s.applications} />
            <h2>Start with the material</h2>
            <p>{s.materials}</p>
            <h2>What to consider</h2>
            <p>{s.consideration}</p>
            <h2>How we approach your enquiry</h2>
            <ol>
              {s.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              Share the intended use, dimensions, quantity and any critical features. Process
              availability, production route, tolerances and finishing are confirmed in your
              quotation.
            </p>
          </article>
          <aside className="detail-aside">
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2>Let’s look at your part.</h2>
            <p>A drawing, a model or a clear description is a good place to start.</p>
            <QuoteLink href={`/quote?service=${s.slug}&source=service`}>Request a quote</QuoteLink>
            <a href="tel:+917837218919">Or call +91 78372 18919</a>
          </aside>
        </div>
      </section>
      <CTA />
    </>
  );
}
