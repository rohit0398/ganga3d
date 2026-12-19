import { PageIntro, ContactDetails } from '@/components/site/common';
import { LeadForm } from '@/features/leads/form';
import { formSettings } from '@/features/leads/settings';
import { services, products } from '@/content/catalog';
export const metadata = {
  title: 'Request a quote',
  description:
    'Tell Ganga3D about your printing, printer, material or lab-setup requirement. Request a tailored quotation from the Ludhiana team.',
  alternates: { canonical: '/quote' },
};
export default async function Quote({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const str = (key: string) => (typeof params[key] === 'string' ? (params[key] as string) : '');
  const type = ['printing', 'equipment', 'materials', 'lab-setup'].includes(str('type'))
    ? str('type')
    : 'printing';
  const initial = {
    type,
    service: services.some((s) => s.slug === str('service')) ? str('service') : 'help',
    product: products.some((p) => p.slug === str('product')) ? str('product') : '',
    source: ['gallery', 'service', 'product', 'study'].includes(str('source'))
      ? str('source')
      : 'quote',
  };
  return (
    <>
      <PageIntro
        eyebrow="Request a quote"
        title="Tell us what you have in mind."
        text="A part, a model or a complete setup. Share the details you have and we’ll discuss the right way forward."
      />
      <section className="section">
        <div className="container contact-layout quote-layout">
          <div>
            <h2 className="form-title">Your requirement</h2>
            <p className="form-intro">
              Not sure about a process or material? Choose “Help me choose” and describe the
              application.
            </p>
            <LeadForm kind="quote" initial={initial} {...formSettings()} />
          </div>
          <aside className="quote-aside">
            <p className="eyebrow">WHAT HAPPENS NEXT</p>
            <h2>From enquiry to a clear plan.</h2>
            <ol>
              <li>We review your requirement and the details you have shared.</li>
              <li>We get in touch to clarify the process, material or equipment configuration.</li>
              <li>You receive a quotation and proposed next steps for approval.</li>
            </ol>
            <p className="fine-print">
              Production dates and pricing are confirmed with your quotation.
            </p>
            <ContactDetails />
          </aside>
        </div>
      </section>
    </>
  );
}
