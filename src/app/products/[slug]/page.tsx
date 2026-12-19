import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import { products } from '@/content/catalog';
import { PageIntro, QuoteLink, CTA, CheckList } from '@/components/site/common';
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((p) => p.slug === slug);
  return p
    ? { title: p.name, description: p.description, alternates: { canonical: `/products/${slug}` } }
    : {};
}
export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <>
      <PageIntro eyebrow={p.category} title={p.name} text={p.description} />
      <section className="section">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div className="product-detail-image">
            <Image src={p.image} alt={p.name} width={800} height={750} priority />
          </div>
          <div className="product-details">
            <p className="eyebrow">AT A GLANCE</p>
            <h2>Built around your application.</h2>
            <CheckList items={p.features} />
            <table className="spec-table">
              <tbody>
                {p.specs.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="fine-print">
              Current configuration, availability, installation, warranty and pricing are confirmed
              with your quotation. Brochure specifications may vary by revision.
            </p>
            <div className="button-row" style={{ marginTop: 27 }}>
              <QuoteLink href={`/quote?type=equipment&product=${p.slug}&source=product`}>
                Enquire about this product
              </QuoteLink>
              <a
                href={p.brochure}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                data-track="brochure_download"
              >
                Brochure (PDF)
                <Download size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <CTA
        title="The printer is one part of the setup."
        text="Discuss materials, software and post-processing with the Ganga3D team."
      />
    </>
  );
}
