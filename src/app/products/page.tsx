import { PageIntro, ProductCard, CTA, SectionTitle, QuoteLink } from '@/components/site/common';
import { products } from '@/content/catalog';
export const metadata = {
  title: 'Printers, scanners & materials',
  description:
    'Explore 3D printers, Peel scanning solutions, filaments, resins and complete printing setups with Ganga3D.',
  alternates: { canonical: '/products' },
};
export default function Products() {
  return (
    <>
      <PageIntro
        eyebrow="Products & setups"
        title="Make room for new possibilities."
        text="Printing platforms, scanning solutions and materials. Build the capability around the work you want to do."
      />
      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="EXPLORE THE EQUIPMENT"
            title="A starting point for your setup."
            text="Tell us about your parts and workflow. We’ll discuss the model, configuration and support you need."
          />
          <div className="grid grid-3">
            {products.map((p) => (
              <ProductCard product={p} key={p.slug} />
            ))}
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container grid grid-2">
          <div>
            <p className="eyebrow">FILAMENTS & RESINS</p>
            <h2>The material matters.</h2>
            <p style={{ margin: '22px 0 28px' }}>
              Match your printer and application with a suitable filament or resin. Share the
              machine, part requirements and quantity so we can discuss compatible options.
            </p>
            <QuoteLink href="/quote?type=materials">Enquire about materials</QuoteLink>
          </div>
          <div>
            <p className="eyebrow">COMPLETE PRINTING SETUPS</p>
            <h2>Think beyond the printer.</h2>
            <p style={{ margin: '22px 0 28px' }}>
              Plan a workflow for a workshop, design studio or educational lab. Discuss equipment,
              post-processing, materials and the space available for your setup.
            </p>
            <QuoteLink href="/quote?type=lab-setup">Plan your setup</QuoteLink>
          </div>
        </div>
      </section>
      <CTA
        title="Choosing equipment for a particular job?"
        text="Let’s work backwards from what you need to make."
      />
    </>
  );
}
