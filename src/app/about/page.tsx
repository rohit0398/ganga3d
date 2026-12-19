import Image from 'next/image';
import { PageIntro, SectionTitle, CTA, CheckList } from '@/components/site/common';
export const metadata = {
  title: 'About Ganga3D',
  description:
    'Meet Ganga3D in Ludhiana: 3D printing services, equipment, materials and printing setups for industry, design and education.',
  alternates: { canonical: '/about' },
};
export default function About() {
  return (
    <>
      <PageIntro
        eyebrow="About Ganga3D"
        title="For people with something to make."
        text="We bring together printing services, equipment and materials to help businesses, designers and students turn ideas into physical things."
      />
      <section className="section">
        <div className="container split">
          <div>
            <p className="eyebrow">BASED IN LUDHIANA</p>
            <h2>
              A practical place
              <br />
              to start your next idea.
            </h2>
            <p style={{ marginTop: 25 }}>
              A prototype to test. A model to present. A printer for a new lab. The starting points
              are different, but each deserves a clear conversation about what comes next.
            </p>
            <p>
              Ganga3D offers guidance across printing services, printer and scanner selection,
              filaments, resins and printing setups. We begin with your application and discuss the
              available options.
            </p>
            <CheckList
              items={[
                'A conversation around your actual requirement',
                'Process and material selection before quotation',
                'Equipment and printing workflows considered together',
              ]}
            />
          </div>
          <div className="split-image">
            <Image
              src="/images/hero.webp"
              alt="Additive manufacturing equipment and tools — process reference"
              width={850}
              height={650}
            />
            <p className="image-note">Additive manufacturing · process reference</p>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <SectionTitle
            eyebrow="HOW WE APPROACH THE WORK"
            title="Useful advice. Clear next steps."
          />
          <div className="grid grid-3">
            {[
              [
                'Understand the application',
                'We ask what the part needs to do before discussing the process.',
              ],
              [
                'Make the options clear',
                'Materials, finishing and production choices are part of the same conversation.',
              ],
              [
                'Think about the whole workflow',
                'For equipment enquiries, we consider materials, post-processing and the intended setup.',
              ],
            ].map(([title, text]) => (
              <div className="about-values" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CTA title="Bring your next idea to the conversation." />
    </>
  );
}
