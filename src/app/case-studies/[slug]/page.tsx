import Image from 'next/image';
import { notFound } from 'next/navigation';
import { studies } from '@/content/catalog';
import { PageIntro, QuoteLink, CTA } from '@/components/site/common';
export function generateStaticParams() {
  return studies.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = studies.find((s) => s.slug === slug);
  return s
    ? { title: s.title, description: s.intro, alternates: { canonical: `/case-studies/${slug}` } }
    : {};
}
export default async function Study({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = studies.find((s) => s.slug === slug);
  if (!s) notFound();
  return (
    <>
      <PageIntro eyebrow={`${s.category} · Application study`} title={s.title} text={s.intro} />
      <section className="section">
        <div className="container detail-layout">
          <article className="prose">
            <p className="content-label">
              Illustrative application study. This is a design and production walkthrough, not a
              commissioned client outcome.
            </p>
            <figure className="detail-photo">
              <Image
                src={s.image}
                alt={`${s.category} application example`}
                width={1000}
                height={700}
                priority
              />
            </figure>
            <h2>The challenge</h2>
            <p>{s.challenge}</p>
            <h2>A practical approach</h2>
            <ol>
              {s.approach.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
            <h2>What to evaluate</h2>
            <p>{s.review}</p>
            <h2>Apply the thinking to your project</h2>
            <p>
              Start with the part’s purpose and the decision it needs to support. Geometry, loads,
              working conditions and quantity help define an appropriate process and material. Your
              own project may need a different approach.
            </p>
          </article>
          <aside className="detail-aside">
            <p className="eyebrow">A SIMILAR REQUIREMENT?</p>
            <h2>Make it your own.</h2>
            <p>Bring your application to the conversation.</p>
            <QuoteLink href={`/quote?service=${s.process}&source=study`}>
              Discuss your project
            </QuoteLink>
          </aside>
        </div>
      </section>
      <CTA />
    </>
  );
}
