'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X, Plus } from 'lucide-react';
import { gallery } from '@/content/catalog';
import { useHydrated } from '@/lib/use-hydrated';

export function Gallery() {
  const hydrated = useHydrated();
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const items = gallery.filter((item) => category === 'All' || item.category === category);
  const close = useCallback(() => {
    dialog.current?.close();
    setSelected(null);
    trigger.current?.focus();
  }, []);
  useEffect(() => {
    if (selected === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [selected]);
  const current = selected === null ? null : items[selected];
  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter gallery">
        {['All', ...new Set(gallery.map((g) => g.category))].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            disabled={!hydrated}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid grid-3 gallery-grid">
        {items.map((item, index) => (
          <figure key={item.id}>
            <button
              aria-label={`View ${item.title}`}
              className="gallery-image"
              disabled={!hydrated}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setSelected(index);
                dialog.current?.showModal();
              }}
            >
              <Image
                src={item.image}
                alt={item.title}
                width={700}
                height={580}
                sizes="(max-width: 700px) 90vw, 33vw"
              />
              <span>
                <Plus size={22} />
              </span>
            </button>
            <figcaption>
              <span className="eyebrow">{item.category}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setSelected((n) => (n === null ? 0 : (n + 1) % items.length));
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setSelected((n) => (n === null ? 0 : (n + items.length - 1) % items.length));
          }
        }}
        aria-labelledby="gallery-title"
      >
        <div className="lightbox-inner">
          <button className="lightbox-close icon-button" onClick={close} aria-label="Close image">
            <X />
          </button>
          {current && (
            <>
              <Image src={current.image} alt={current.title} width={1200} height={850} />
              <div className="lightbox-caption">
                <div>
                  <p className="eyebrow">
                    {current.category} · {selected! + 1} / {items.length}
                  </p>
                  <h2 id="gallery-title">{current.title}</h2>
                  <p>{current.detail}</p>
                  <Link
                    className="text-link"
                    href={`/quote?service=${current.service}&source=gallery`}
                    data-track="gallery_quote_click"
                  >
                    Discuss a similar application
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
                <div className="lightbox-controls">
                  <button
                    className="icon-button"
                    aria-label="Previous image"
                    onClick={() => setSelected((n) => (n! + items.length - 1) % items.length)}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Next image"
                    onClick={() => setSelected((n) => (n! + 1) % items.length)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
