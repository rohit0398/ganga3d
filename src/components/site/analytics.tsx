'use client';
import { Analytics, track } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { useEffect } from 'react';
import { analyticsUrl } from '@/lib/analytics-url';

let measurementAllowed = false;
export function safeTrack(event: string, properties?: Record<string, string>) {
  if (measurementAllowed) {
    try {
      track(event, properties);
    } catch {
      /* Measurement must never interrupt an enquiry. */
    }
  }
}
export function SiteAnalytics({ enabled = false }: { enabled?: boolean }) {
  useEffect(() => {
    measurementAllowed = enabled;
    if (!enabled) return;
    const listener = (event: MouseEvent) => {
      const el = (event.target as Element)?.closest<HTMLElement>('[data-track]');
      if (el) safeTrack(el.dataset.track!, { placement: el.dataset.placement || 'content' });
    };
    document.addEventListener('click', listener);
    return () => {
      measurementAllowed = false;
      document.removeEventListener('click', listener);
    };
  }, [enabled]);
  if (!enabled) return null;
  return (
    <>
      <Analytics beforeSend={(event) => ({ ...event, url: analyticsUrl(event.url) })} />
      <SpeedInsights beforeSend={(event) => ({ ...event, url: analyticsUrl(event.url) })} />
    </>
  );
}
