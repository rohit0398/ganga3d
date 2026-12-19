import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { PageIntro, CTA, SectionTitle } from '@/components/site/common';
import { services, faqs } from '@/content/catalog';
export const metadata = {
  title: '3D printing services',
  description:
    'Explore FDM, resin, SLS and MultiJet printing for prototypes, tooling and models with Ganga3D in Ludhiana.',
  alternates: { canonical: '/services' },
};
export default function Services() {
  return (
    <>
      <PageIntro
        eyebrow="Printing services"
        title="The right process starts with your part."
        text="From a first model to a functional component, we help you explore the process, material and finish around your application."
      />
      <section className="section">
        <div className="container grid grid-2">
          {services.map((s, i) => (
            <article className="study-card" key={s.slug}>
              <Link href={`/services/${s.slug}`} className="card-image">
                <Image
                  src={s.image}
                  alt={`${s.name} application example`}
                  width={700}
                  height={500}
                />
              </Link>
              <p className="eyebrow">0{i + 1} / PRINTING PROCESS</p>
              <h2 style={{ fontSize: 32, marginBottom: 16 }}>{s.name}</h2>
              <p>{s.description}</p>
              <Link className="text-link" href={`/services/${s.slug}`}>
                Explore {s.name}
                <ArrowUpRight size={17} />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <SectionTitle
            eyebrow="A QUICK COMPARISON"
            title="Choose for the job in hand."
            text="A starting point for the conversation. Final suitability depends on your geometry and requirements."
          />
          <div className="table-scroll">
            <table className="comparison">
              <thead>
                <tr>
                  <th scope="col">Process</th>
                  <th scope="col">Useful starting points</th>
                  <th scope="col">Discuss before printing</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['FDM', 'Prototypes, fixtures, housings', 'Layer direction, loading and finish'],
                  [
                    'SLA / resin',
                    'Detailed models and visual prototypes',
                    'Resin properties, supports and curing',
                  ],
                  [
                    'SLS',
                    'Complex polymer parts and small batches',
                    'Geometry, powder removal and texture',
                  ],
                  [
                    'MultiJet',
                    'Detailed patterns and model making',
                    'Pattern requirements and downstream use',
                  ],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell) => (
                      <td key={cell}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container split faq-split">
          <SectionTitle eyebrow="GOOD TO KNOW" title="A few useful answers." />
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CTA
        title="Not sure where to start?"
        text="Tell us what the part needs to do. We can discuss the process together."
      />
    </>
  );
}
