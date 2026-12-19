import { PageIntro, ContactDetails } from '@/components/site/common';
import { LeadForm } from '@/features/leads/form';
import { formSettings } from '@/features/leads/settings';
export const metadata = {
  title: 'Contact us',
  description:
    'Contact Ganga3D at Janta Nagar, Bhagwan Chowk, Ludhiana. Call +91 7837218919 or +91 9653650123, or send an enquiry.',
  alternates: { canonical: '/contact' },
};
export default function Contact() {
  return (
    <>
      <PageIntro
        eyebrow="Contact"
        title="Let’s start with a conversation."
        text="A question about printing, a new setup or an idea you want to explore. Our Ludhiana team is here to discuss the next step."
      />
      <section className="section">
        <div className="container contact-layout">
          <ContactDetails />
          <div>
            <h2 className="form-title">What can we help with?</h2>
            <p className="form-intro">
              For a detailed project enquiry, you can also use our{' '}
              <a href="/quote" className="text-link">
                quote form
              </a>
              .
            </p>
            <LeadForm {...formSettings()} />
          </div>
        </div>
      </section>
    </>
  );
}
