import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="container">
      <div className="success-panel">
        <p className="eyebrow">404 · PAGE NOT FOUND</p>
        <h1>Let’s find a useful starting point.</h1>
        <p>
          This page is unavailable. Explore our printing services or talk to the team about what you
          need.
        </p>
        <div className="button-row">
          <Link className="button" href="/services">
            Explore services
          </Link>
          <Link className="text-link" href="/contact">
            Contact the team
          </Link>
        </div>
      </div>
    </section>
  );
}
