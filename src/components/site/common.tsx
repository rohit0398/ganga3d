import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { site } from '@/config/site';
import type { Article } from '@/content/articles';
import type { Product, Study } from '@/content/catalog';
import { Wordmark } from './header';

export function QuoteLink({
  children = 'Get a quote',
  href = '/quote',
  outline = false,
  placement = 'content',
}: {
  children?: React.ReactNode;
  href?: string;
  outline?: boolean;
  placement?: string;
}) {
  return (
    <Link
      className={`button ${outline ? 'button-outline' : ''}`}
      href={href}
      data-track="quote_cta_click"
      data-placement={placement}
    >
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  text,
  href,
  link = 'Explore more',
}: {
  eyebrow: string;
  title: string;
  text?: string;
  href?: string;
  link?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {text && <p className="section-description">{text}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {link}
          <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <section className="page-intro">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>{eyebrow}</span>
        </div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="intro-description">{text}</p>
      </div>
    </section>
  );
}
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-image">
        <Image
          src={product.image}
          alt={product.name}
          width={600}
          height={500}
          sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 30vw"
        />
      </Link>
      <p className="eyebrow">{product.category}</p>
      <h3>
        <Link href={`/products/${product.slug}`}>{product.name}</Link>
      </h3>
      <p>{product.description}</p>
      <Link href={`/products/${product.slug}`} className="text-link">
        Explore product
        <ArrowUpRight size={17} />
      </Link>
    </article>
  );
}
export function StudyCard({ study }: { study: Study }) {
  return (
    <article className="study-card">
      <Link href={`/case-studies/${study.slug}`} className="card-image">
        <Image
          src={study.image}
          alt={study.title.replace('.', '')}
          width={700}
          height={520}
          sizes="(max-width: 700px) 90vw, 33vw"
        />
      </Link>
      <p className="eyebrow">{study.category} · Application study</p>
      <h3>
        <Link href={`/case-studies/${study.slug}`}>{study.title}</Link>
      </h3>
      <p>{study.intro}</p>
      <Link href={`/case-studies/${study.slug}`} className="text-link">
        Read the study
        <ArrowUpRight size={17} />
      </Link>
    </article>
  );
}
export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="article-card">
      <Link
        href={`/blog/${article.slug}`}
        className="card-image"
        aria-label={`Read ${article.title}`}
      >
        <Image
          src={article.image}
          alt=""
          width={700}
          height={460}
          sizes="(max-width: 700px) 90vw, 33vw"
        />
      </Link>
      <div className="article-meta">
        {article.category}
        <span>{article.minutes} min read</span>
      </div>
      <h3>
        <Link href={`/blog/${article.slug}`}>{article.title}</Link>
      </h3>
      <p>{article.excerpt}</p>
      <Link href={`/blog/${article.slug}`} className="text-link">
        Read article
        <ArrowRight size={17} />
      </Link>
    </article>
  );
}
export function CTA({
  title = 'Have something in mind?',
  text = 'A model, a component or a complete printing setup. Tell us what you are working on.',
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="cta-band">
      <div className="container">
        <div>
          <p className="eyebrow">LET’S MAKE IT HAPPEN</p>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <QuoteLink placement="bottom" />
      </div>
    </section>
  );
}
export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="check-list">
      {items.map((item) => (
        <li key={item}>
          <Check size={17} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
export function ContactDetails() {
  return (
    <div className="contact-details">
      <div>
        <Phone size={20} />
        <div>
          <h3>Call the team</h3>
          {site.phones.map((p) => (
            <a key={p.href} href={p.href} data-track="phone_click">
              {p.label}
            </a>
          ))}
        </div>
      </div>
      <div>
        <Mail size={20} />
        <div>
          <h3>Write to us</h3>
          <a href={`mailto:${site.email}`} data-track="email_click">
            {site.email}
          </a>
        </div>
      </div>
      <div>
        <MapPin size={20} />
        <div>
          <h3>Find us in Ludhiana</h3>
          <p>{site.address}</p>
          <a className="text-link" href={site.map} target="_blank" rel="noopener noreferrer">
            Get directions
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" aria-label="Ganga3D home">
            <Wordmark />
          </Link>
          <p>
            Ideas deserve to take shape.
            <br />
            Let’s make yours real.
          </p>
          <p className="footer-location">Ludhiana, Punjab · India</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/services">Printing services</Link>
          <Link href="/products">Printers & materials</Link>
          <Link href="/case-studies">Case studies</Link>
          <Link href="/gallery">Gallery</Link>
        </div>
        <div>
          <h2>Ganga3D</h2>
          <Link href="/about">About us</Link>
          <Link href="/blog">From the blog</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/quote">Request a quote</Link>
        </div>
        <div>
          <h2>Let’s talk</h2>
          {site.phones.map((p) => (
            <a key={p.href} href={p.href}>
              {p.label}
            </a>
          ))}
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <p>{site.address}</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Ganga3D. All rights reserved.</span>
        <div>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms of enquiry</Link>
        </div>
      </div>
    </footer>
  );
}
