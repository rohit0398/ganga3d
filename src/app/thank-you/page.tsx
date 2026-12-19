import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { site } from '@/config/site';
export const metadata = { title: 'Thank you', robots: { index: false, follow: false } };
export default function ThankYou() {
  return (
    <section className="container">
      <div className="success-panel">
        <CheckCircle2 size={45} strokeWidth={1} />
        <p className="eyebrow">THANK YOU FOR GETTING IN TOUCH</p>
        <h1>Your idea has a next step.</h1>
        <p>
          Your enquiry has been received. The team will review your requirement and contact you
          using the details you provided. If you need to add anything, call {site.phones[0].label}.
        </p>
        <div className="button-row">
          <Link className="button" href="/">
            Back to home
          </Link>
          <Link className="text-link" href="/blog">
            Explore the guides
          </Link>
        </div>
      </div>
    </section>
  );
}
