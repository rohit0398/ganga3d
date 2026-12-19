import { PageIntro, ArticleCard, CTA } from '@/components/site/common';
import { articles } from '@/content/articles';
export const metadata = {
  title: 'Blog & printing guides',
  description:
    'Practical notes on 3D printing processes, files, tooling and design applications from Ganga3D.',
  alternates: { canonical: '/blog' },
};
export default function Blog() {
  return (
    <>
      <PageIntro
        eyebrow="Blog & guides"
        title="A better understanding. A better brief."
        text="Practical notes on processes, materials and making things. Start with the questions that help a project move forward."
      />
      <section className="section">
        <div className="container grid grid-3">
          {articles.map((a) => (
            <ArticleCard article={a} key={a.slug} />
          ))}
        </div>
      </section>
      <CTA title="Ready to put an idea into practice?" />
    </>
  );
}
