import { PageIntro } from '@/components/site/common';
export const metadata = { title: 'Privacy notice', alternates: { canonical: '/privacy' } };
export default function Privacy() {
  return (
    <>
      <PageIntro
        eyebrow="Privacy notice"
        title="Your enquiry and your information."
        text="How Ganga3D uses information shared through this website."
      />
      <section className="section">
        <article className="container prose">
          <h2>Information you choose to share</h2>
          <p>
            When you enquire, we collect the contact details, company information and project
            requirements you provide. You can provide an email address, phone number or both. If
            private attachments are available, we also receive the files you choose to upload.
          </p>
          <h2>Why we use it</h2>
          <p>
            We use this information to respond to your enquiry, discuss feasibility, prepare
            quotations and follow up on the work you requested. An enquiry does not subscribe you to
            a marketing mailing list.
          </p>
          <h2>Services involved in handling an enquiry</h2>
          <p>
            The website and its service providers process enquiries, store records and help protect
            the form against abuse. These may include Vercel for hosting, a managed database and
            rate-limiting provider, and Cloudflare Turnstile for security checks. A limited enquiry
            summary, including a contact method, may be sent to the sales team through Telegram.
            Uploaded project files are not sent through the Telegram notification.
          </p>
          <h2>Files and confidential information</h2>
          <p>
            Share only the information needed to discuss the work. If your project requires a
            confidentiality agreement or special handling, contact us before sending sensitive
            files. Uploaded files are checked before they are attached to an enquiry and access is
            restricted.
          </p>
          <h2>Measurement and security</h2>
          <p>
            Where enabled, website analytics help us understand page use and enquiry journeys. Form
            contents, contact details and uploaded filenames are excluded from custom analytics
            events. Technical abuse controls use short-lived identifiers to limit repeated
            submissions.
          </p>
          <h2>Keeping and removing information</h2>
          <p>
            We keep enquiry information while responding and while it is needed for an active
            business relationship. Routine inactive enquiry records are reviewed for removal after
            180 days, unless ongoing work or record-keeping requirements apply. Unattached files are
            reviewed for removal when no longer needed. Project-file retention is reviewed when work
            closes. Copies in backups or authorised communications may follow a different deletion
            cycle.
          </p>
          <h2>Your questions</h2>
          <p>
            To ask about your information, correct contact details or request deletion, email{' '}
            <a href="mailto:printofy3d@gmail.com">printofy3d@gmail.com</a> or call{' '}
            <a href="tel:+917837218919">+91 78372 18919</a>. Please provide enough context to locate
            your enquiry without sending unnecessary personal information.
          </p>
        </article>
      </section>
    </>
  );
}
