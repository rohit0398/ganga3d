import { PageIntro, CTA } from '@/components/site/common';
import { Gallery } from '@/components/site/gallery';
export const metadata = {
  title: 'Gallery',
  description:
    'Explore 3D printing applications, process photography and equipment references from the Ganga3D content library.',
  alternates: { canonical: '/gallery' },
};
export default function GalleryPage() {
  return (
    <>
      <PageIntro
        eyebrow="Gallery"
        title="From the screen to something real."
        text="A closer look at printing applications, processes and equipment. Explore an image to find a starting point for your own project."
      />
      <section className="section">
        <div className="container">
          <p className="content-label">
            Application and equipment references from the client’s existing content library. Images
            illustrate possibilities and do not imply a commissioned Ganga3D project.
          </p>
          <Gallery />
        </div>
      </section>
      <CTA />
    </>
  );
}
