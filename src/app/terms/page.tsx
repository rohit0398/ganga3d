import { PageIntro } from '@/components/site/common';
export const metadata = { title: 'Terms of enquiry', alternates: { canonical: '/terms' } };
export default function Terms() {
  return (
    <>
      <PageIntro
        eyebrow="Terms of enquiry"
        title="A clear starting point."
        text="A few things to know when exploring our services and equipment."
      />
      <section className="section">
        <article className="container prose">
          <h2>Enquiries and quotations</h2>
          <p>
            Sending a form starts a conversation. It does not place an order, reserve equipment or
            confirm a price. Scope, price, payment, production dates and delivery are agreed
            separately in the quotation and order process.
          </p>
          <h2>Technical information</h2>
          <p>
            Process descriptions and application examples help explain possible approaches.
            Suitability depends on the actual design, material, operating conditions and intended
            use. Product availability and specifications are confirmed against the supplied
            configuration and current supplier information.
          </p>
          <h2>Models, designs and files</h2>
          <p>
            Please share files you are entitled to use and tell us about any restrictions. Confirm
            dimensions, units, revision and the features that are critical to your application.
            Design review, prototyping and any testing requirements should be included in the agreed
            brief.
          </p>
          <h2>Application studies and imagery</h2>
          <p>
            Application studies on this website illustrate a workflow. Unless explicitly identified
            as a documented client project, they are not reports of commissioned customer work or
            measured customer outcomes. Product and process images may come from the existing client
            library or supplier references.
          </p>
          <h2>Production and validation</h2>
          <p>
            Material properties, finishing and build orientation influence a printed part. Where
            engineering validation or certification is needed, discuss it before ordering and define
            the responsible approval process. A prototype is not automatically approved for final
            use.
          </p>
          <h2>Contact</h2>
          <p>
            Questions about an enquiry or quotation can be sent to{' '}
            <a href="mailto:printofy3d@gmail.com">printofy3d@gmail.com</a>. Ganga3D is based at
            1201/1, Janta Nagar, Bhagwan Chowk, Ludhiana.
          </p>
        </article>
      </section>
    </>
  );
}
