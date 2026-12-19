import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  Layers3,
  Printer,
  ScanLine,
  Boxes,
  MoveUpRight,
  Lightbulb,
  Wrench,
  PackageCheck,
} from 'lucide-react';
import {
  SectionTitle,
  QuoteLink,
  ProductCard,
  StudyCard,
  ArticleCard,
  ContactDetails,
} from '@/components/site/common';
import { services, products, studies, faqs } from '@/content/catalog';
import { articles } from '@/content/articles';
import { LeadForm } from '@/features/leads/form';
import { formSettings } from '@/features/leads/settings';
export const metadata = { alternates: { canonical: '/' } };
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-photo">
          <Image
            src="/images/hero.webp"
            alt="3D printers and tools in an additive manufacturing workspace"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="container hero-content">
          <p className="eyebrow">FROM A FIRST IDEA TO A PHYSICAL PART</p>
          <h1>
            Good ideas deserve
            <br />
            to take <em>shape.</em>
          </h1>
          <p className="hero-description">
            3D printing, printers and materials.
            <br />
            Practical solutions for the things you want to make.
          </p>
          <div className="button-row">
            <QuoteLink placement="hero">Discuss your project</QuoteLink>
            <Link href="/services" className="hero-secondary">
              Explore our services
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <span className="hero-caption">THINK IT. DESIGN IT. MAKE IT.</span>
      </section>
      <div className="capability-strip">
        <div className="container">
          {[
            [Layers3, '3D printing', '/services'],
            [Printer, 'Printers & materials', '/products'],
            [ScanLine, 'Scanning solutions', '/products/peel-3'],
            [Boxes, 'Complete lab setups', '/quote?type=lab-setup'],
          ].map(([Icon, label, href]) => {
            const I = Icon as typeof Layers3;
            return (
              <Link href={href as string} key={label as string}>
                <I size={22} strokeWidth={1.4} />
                {label as string}
                <ArrowUpRight size={13} />
              </Link>
            );
          })}
        </div>
      </div>
      <section className="section">
        <div className="container split">
          <div>
            <p className="eyebrow">WHY 3D PRINTING?</p>
            <h2>
              A shorter distance
              <br />
              between idea and object.
            </h2>
            <p style={{ marginTop: 24 }}>
              Test a concept. Refine a component. Make a tool that fits the job. Additive
              manufacturing gives your next idea a practical place to start.
            </p>
            <div className="benefit-list">
              {[
                [
                  Lightbulb,
                  'Make the idea tangible',
                  'Move beyond the screen with a model you can hold, assess and discuss.',
                ],
                [
                  Wrench,
                  'Design around the application',
                  'Explore geometry, material and finish for the way your part will be used.',
                ],
                [
                  PackageCheck,
                  'Start with what you need',
                  'From a first prototype to a small batch, discuss the right scale for the job.',
                ],
              ].map(([Icon, title, text]) => {
                const I = Icon as typeof Lightbulb;
                return (
                  <div className="benefit" key={title as string}>
                    <I size={24} strokeWidth={1.3} />
                    <div>
                      <h3>{title as string}</h3>
                      <p>{text as string}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="split-image">
            <Image
              src="/images/printing.webp"
              alt="Close-up of a filament 3D printing process"
              width={650}
              height={650}
              sizes="(max-width:700px) 90vw, 45vw"
            />
            <div className="image-note">
              <span>Built layer by layer</span>
              <span>Made to explore possibilities</span>
            </div>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <SectionTitle eyebrow="A SIMPLE WAY FORWARD" title="Your project. Three clear steps." />
          <div className="steps">
            {[
              [
                '01',
                'Share your requirement',
                'A model, drawing or an idea. Tell us what you are making and what it needs to do.',
              ],
              [
                '02',
                'Find the right approach',
                'We discuss the process, material and finish, then prepare a quotation for your approval.',
              ],
              [
                '03',
                'Bring it into the real world',
                'Once the details are agreed, your project moves into production and the delivery schedule is confirmed.',
              ],
            ].map(([n, title, text]) => (
              <div className="step" key={n}>
                <div className="step-number">
                  <span>{n} /</span>
                  <MoveUpRight size={18} strokeWidth={1} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="OUR SERVICES"
            title="Different processes. The right possibilities."
            text="Choose around the part, not just the technology. We’ll help you find a useful starting point."
            href="/services"
            link="All printing services"
          />
          <div className="service-grid">
            {services.map((service, i) => (
              <article className="service-card" key={service.slug}>
                <span>0{i + 1}</span>
                <h3>{service.name}</h3>
                <p>{service.short}</p>
                <Link href={`/services/${service.slug}`} className="text-link">
                  Explore process
                  <ArrowUpRight size={16} />
                </Link>
              </article>
            ))}
          </div>
          <div className="applications">
            <p>MADE FOR YOUR APPLICATION</p>
            <div>
              {[
                'Rapid prototyping',
                'Jigs & fixtures',
                'Architectural models',
                'Art & jewellery',
                'Custom components',
              ].map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <SectionTitle
            eyebrow="APPLICATIONS IN FOCUS"
            title="See what a different approach can make."
            text="Explore the thinking behind practical printing applications, from locating a part to testing an assembly."
            href="/case-studies"
            link="Explore the studies"
          />
          <div className="grid grid-3">
            {studies.map((study) => (
              <StudyCard key={study.slug} study={study} />
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="PRINTERS, SCANNERS & MATERIALS"
            title="Bring the capability closer."
            text="Equip your workshop, studio or lab. Explore printing platforms and the materials that bring them to life."
            href="/products"
            link="View the equipment"
          />
          <div className="grid grid-3">
            {[products[0], products[1], products[4]].map((product) => (
              <ProductCard product={product} key={product.slug} />
            ))}
          </div>
        </div>
      </section>
      <section className="section industry-band">
        <div className="container">
          <SectionTitle
            eyebrow="IDEAS ACROSS INDUSTRIES"
            title="A useful tool in many hands."
            text="Different teams ask different things of a part. We begin with the application."
          />
          <div className="grid grid-3">
            {[
              [
                'Engineering & manufacturing',
                'Test fit, develop a fixture or explore a custom component.',
              ],
              [
                'Automotive development',
                'Bring concepts and assembly checks into the physical world.',
              ],
              ['Architecture & design', 'Make scale, form and detail easier to understand.'],
              ['Education & research', 'Turn learning and experiments into tangible models.'],
              [
                'Art & jewellery',
                'Explore intricate patterns, expressive forms and display pieces.',
              ],
              ['Product development', 'Compare iterations before committing to the next step.'],
            ].map(([title, text]) => (
              <div className="industry-item" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <div>
            <p className="eyebrow">MEET GANGA3D</p>
            <h2>
              For people with
              <br />
              something to make.
            </h2>
          </div>
          <div>
            <p>
              Based in Ludhiana, we bring together 3D printing services, equipment and materials for
              businesses, designers and students.
            </p>
            <p>
              Whether you need a part printed or help planning a complete setup, it starts with a
              conversation about the work.
            </p>
            <Link className="text-link" href="/about">
              Get to know Ganga3D
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <SectionTitle
            eyebrow="FROM THE BLOG"
            title="A little knowledge. A better starting point."
            href="/blog"
            link="Read all articles"
          />
          <div className="grid grid-3">
            {articles.slice(0, 3).map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container split faq-split">
          <SectionTitle eyebrow="COMMON QUESTIONS" title="Before you get started." />
          <div className="faq-list">
            {faqs.slice(0, 4).map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-tint" id="enquiry">
        <div className="container contact-layout">
          <div>
            <p className="eyebrow">LET’S TALK ABOUT YOUR PROJECT</p>
            <h2>
              What do you want
              <br />
              to make next?
            </h2>
            <p style={{ margin: '22px 0 35px' }}>
              Tell us a little about your idea. Our Ludhiana team can help you work out the next
              step.
            </p>
            <ContactDetails />
          </div>
          <div>
            <h3 className="form-title">Start a conversation.</h3>
            <p className="form-intro">Share your requirement and a way to reach you.</p>
            <LeadForm {...formSettings()} initial={{ source: 'homepage' }} />
          </div>
        </div>
      </section>
    </>
  );
}
