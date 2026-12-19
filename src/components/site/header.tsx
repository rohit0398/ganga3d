'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { site } from '@/config/site';
import { useHydrated } from '@/lib/use-hydrated';

export function Wordmark() {
  return (
    <span className="wordmark">
      <svg viewBox="0 0 36 40" width="31" height="35" aria-hidden="true">
        <path
          d="M18 2 34 11v18L18 38 2 29V11Z M2 11l16 9 16-9 M18 20v18 M10 7l16 9v9l-8 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <span>
        Ganga<span className="wordmark-light">3D</span>
        <small>IDEAS. MADE REAL.</small>
      </span>
    </span>
  );
}
const links = [
  ['/services', 'Services'],
  ['/products', 'Products'],
  ['/case-studies', 'Case studies'],
  ['/gallery', 'Gallery'],
  ['/blog', 'Blog'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];
export function Header() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>3D PRINTING & ADDITIVE MANUFACTURING · LUDHIANA</span>
          <div>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.phones[0].href}>{site.phones[0].label}</a>
          </div>
        </div>
      </div>
      <header className="header">
        <div className="container header-inner">
          <Link href="/" aria-label="Ganga3D home" onClick={() => setOpen(false)}>
            <Wordmark />
          </Link>
          <button
            className="menu-toggle"
            disabled={!hydrated}
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            id="main-nav"
            className={open ? 'navigation open' : 'navigation'}
            aria-label="Main navigation"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
            }}
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={
                  pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined
                }
              >
                {label}
              </Link>
            ))}
            <Link
              href="/quote"
              className="button button-small"
              onClick={() => setOpen(false)}
              data-track="quote_cta_click"
              data-placement="header"
            >
              Get a quote <ArrowUpRight size={16} />
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
