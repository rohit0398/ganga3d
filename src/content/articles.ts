export type Article = {
  slug: string;
  title: string;
  category: string;
  image: string;
  excerpt: string;
  minutes: number;
  sections: { heading: string; paragraphs: string[] }[];
  source?: { label: string; url: string };
};
export const articles: Article[] = [
  {
    slug: 'choosing-a-3d-printing-process',
    title: 'FDM, SLA or SLS: start with the part.',
    category: 'Process guide',
    image: '/images/end-use.webp',
    excerpt: 'A practical way to narrow down the process for your next prototype or component.',
    minutes: 4,
    sections: [
      {
        heading: 'Begin with the question the part needs to answer',
        paragraphs: [
          'Is this a model to discuss, a fit check, or a part that needs to carry a load? These are different briefs. Start with the use, then add dimensions, quantity, temperature and any appearance requirements.',
          'A quotation becomes more useful when it explains why a process suits the job, rather than simply naming a technology.',
        ],
      },
      {
        heading: 'FDM: useful for iteration and tooling',
        paragraphs: [
          'Filament printing is a common starting point for concept development, housings and fixtures. The choice of thermoplastic and orientation affects the result.',
          'Expect visible layer texture unless a finishing process is agreed. Features that cross layer boundaries and areas exposed to heat need particular attention.',
        ],
      },
      {
        heading: 'Resin printing: consider detail and post-processing',
        paragraphs: [
          'SLA and related resin processes are useful when small features and surface appearance are central to the brief. Support placement, washing and curing are part of the workflow.',
          'Select the resin against the task. A general-purpose display material should not be assumed suitable for a highly loaded component.',
        ],
      },
      {
        heading: 'SLS: look at geometry and batch requirements',
        paragraphs: [
          'Polymer powder-bed printing can support complex geometries without conventional attached supports. Powder removal, surface texture and feature size still need consideration.',
          'Share the complete brief with the team. There is no single process that is best for every part.',
        ],
      },
    ],
  },
  {
    slug: 'prepare-files-for-a-quote',
    title: 'What to send with your 3D printing enquiry.',
    category: 'Getting started',
    image: '/images/jigs.webp',
    excerpt: 'A little context makes it easier to recommend a process and prepare a useful quote.',
    minutes: 3,
    sections: [
      {
        heading: 'Share the geometry and the scale',
        paragraphs: [
          'Send a model file when available and state the units. STL and 3MF are commonly used for printing, while STEP can help when discussing the underlying design. A PDF drawing can communicate important dimensions.',
          'Check that the file represents the intended revision. If a dimension is critical, identify it explicitly rather than relying on a screenshot.',
        ],
      },
      {
        heading: 'Describe what the part does',
        paragraphs: [
          'Include intended use, quantity, finish, colour preference and the date you are working towards. Tell us about loading, heat or exposure that could influence material selection.',
          'If you are unsure of a material or process, say so. A clear application description is more useful than an uncertain specification.',
        ],
      },
      {
        heading: 'Mark the features that matter',
        paragraphs: [
          'Threads, mating faces, holes and bearing locations often need a separate conversation about tolerances and finishing. Explain how the part interfaces with other components.',
          'Share only the files needed for the enquiry. Discuss confidential work and any agreement requirements before sending sensitive project information.',
        ],
      },
      {
        heading: 'No model yet?',
        paragraphs: [
          'A sketch, reference dimensions or photographs can start the conversation. The team can discuss the work required before a print-ready model is available. A printing quote and design-development work may be separate parts of the brief.',
        ],
      },
    ],
  },
  {
    slug: '3d-printed-jigs-and-fixtures',
    title: 'A closer look at printed jigs and fixtures.',
    category: 'Applications',
    image: '/images/engineering.webp',
    excerpt: 'Design around the task, the workpiece and the person using it.',
    minutes: 4,
    sections: [
      {
        heading: 'Start on the workshop floor',
        paragraphs: [
          'Observe the task before designing a fixture. Note how a component is picked up, located, held and released. Identify the surfaces that must remain accessible.',
          'A good brief includes the workpiece, the operation and the forces involved. The fixture is one part of that system.',
        ],
      },
      {
        heading: 'Make the first version easy to evaluate',
        paragraphs: [
          'An initial printed model can help assess access and fit before committing to a more developed design. Include identifiable locating features and allow room for fasteners or inserts where needed.',
          'Plan the print direction and contact geometry against loading and wear. The most convenient orientation to print is not always the most appropriate orientation for the task.',
        ],
      },
      {
        heading: 'Validate before routine use',
        paragraphs: [
          'Check repeatability, movement under load and how the fixture changes with repeated handling. A printed prototype is not automatically validated production tooling.',
          'Record changes between versions so the next print reflects what was learned. Where safety-critical operations are involved, the responsible engineering team should define and approve the validation.',
        ],
      },
    ],
  },
  {
    slug: 'infinity-cube',
    title: 'The Infinity Cube: light, reflection and a printed frame.',
    category: 'Design notes',
    image: '/images/printing.webp',
    excerpt: 'A maker project that brings printed structure and a simple optical idea together.',
    minutes: 3,
    source: { label: 'Teaching Tech — Michael Laws', url: 'https://www.youtube.com/@TeachingTech' },
    sections: [
      {
        heading: 'A small structure with an unusual effect',
        paragraphs: [
          'An infinity mirror uses reflection to make a shallow volume appear much deeper. Applying the idea to a cube introduces several viewing directions and turns the frame into an important part of the object.',
          'The maker project discussed in STPL’s reference article is credited to Michael Laws of Teaching Tech. This design note explores the manufacturing considerations; it is not a Ganga3D commissioned project or a product listing.',
        ],
      },
      {
        heading: 'Why print the frame?',
        paragraphs: [
          'A printed frame can combine panel slots, assembly features and spaces for lighting in one design. It also lets a maker test proportions and revise clearances without changing a conventional fabrication setup.',
          'Panel thickness, fit and assembly order should be checked together. A small test section can help verify clearances before printing every component.',
        ],
      },
      {
        heading: 'Treat the whole assembly as the project',
        paragraphs: [
          'The printed parts are only one element. Reflective panels, lighting, wiring and a suitable controller form a complete assembly. Follow the original creator’s documentation and the component manufacturers’ electrical instructions.',
          'If you are exploring a similar display, bring the overall dimensions and assembly requirements to the discussion. Process and material selection begin with those details.',
        ],
      },
    ],
  },
];
