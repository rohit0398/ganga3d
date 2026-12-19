import { PageIntro, StudyCard, CTA } from '@/components/site/common';
import { studies } from '@/content/catalog';
export const metadata = {
  title: 'Case studies & applications',
  description:
    'Explore practical application studies for 3D printed fixtures, functional prototypes and detailed models.',
  alternates: { canonical: '/case-studies' },
};
export default function CaseStudies() {
  return (
    <>
      <PageIntro
        eyebrow="Case studies & applications"
        title="The possibilities, in practice."
        text="Explore how a printing project can take shape. These application studies walk through an illustrative brief, an approach and the checks that matter."
      />
      <section className="section">
        <div className="container">
          <p className="content-label">
            Application studies are illustrative workflows, rather than reports of commissioned
            client projects. Product and part imagery is drawn from the client’s existing reference
            library.
          </p>
          <div className="grid grid-3">
            {studies.map((s) => (
              <StudyCard study={s} key={s.slug} />
            ))}
          </div>
        </div>
      </section>
      <CTA
        title="Working on a similar challenge?"
        text="Tell us about the real-world requirements of your part or model."
      />
    </>
  );
}
