export type Service = {
  slug: string;
  name: string;
  short: string;
  description: string;
  image: string;
  applications: string[];
  materials: string;
  consideration: string;
  steps: string[];
};
export const services: Service[] = [
  {
    slug: 'fdm',
    name: 'FDM printing',
    short: 'Practical parts. Room to iterate.',
    description:
      'A versatile starting point for testing a design, making a fixture or building a larger model. Fused deposition modelling creates parts layer by layer from thermoplastic filament.',
    image: '/images/jigs.webp',
    applications: [
      'Fit and assembly checks',
      'Manufacturing jigs and fixtures',
      'Concept and architectural models',
      'Custom housings and enclosures',
    ],
    materials: 'Discuss PLA, PETG, ABS and application-specific thermoplastics with our team.',
    consideration:
      'Layer direction, loading and surface finish influence the design. Tell us how the part will be used so we can recommend an approach.',
    steps: [
      'Review geometry, scale and intended use.',
      'Select material, orientation and finishing.',
      'Confirm a quotation before printing.',
    ],
  },
  {
    slug: 'sla',
    name: 'SLA & resin printing',
    short: 'Fine detail. Considered finish.',
    description:
      'Resin printing suits detailed models, visual prototypes and small features. We help you match the resin and finishing process to the purpose of your part.',
    image: '/images/resin.webp',
    applications: [
      'Detailed product prototypes',
      'Presentation models',
      'Small intricate components',
      'Patterns and design development',
    ],
    materials:
      'General-purpose, tough, clear and specialist resins can be discussed against your requirements.',
    consideration:
      'Resin choice and post-curing matter. A detailed visual model and a loaded functional part may need different materials.',
    steps: [
      'Review detail, wall thickness and support areas.',
      'Discuss resin properties and the expected finish.',
      'Agree on production and post-processing.',
    ],
  },
  {
    slug: 'sls',
    name: 'SLS printing',
    short: 'Complex geometry. Functional thinking.',
    description:
      'Selective laser sintering builds polymer parts from powder. Surrounding powder supports the build, making the process useful for shapes that are difficult to support conventionally.',
    image: '/images/end-use.webp',
    applications: [
      'Complex functional prototypes',
      'Connected and nested geometries',
      'Low-volume components',
      'Engineering design iterations',
    ],
    materials: 'Nylon-based polymer options depend on the part and available process.',
    consideration:
      'Allow for powder removal, minimum features and surface texture. Availability and material suitability are confirmed with your quote.',
    steps: [
      'Assess geometry and powder access.',
      'Match material properties to the application.',
      'Confirm batch requirements and finishing.',
    ],
  },
  {
    slug: 'mjp',
    name: 'MultiJet printing',
    short: 'Small features. Precise patterns.',
    description:
      'MultiJet printing deposits material in fine layers. It offers a route to detailed patterns and models, including wax applications for jewellery and investment casting.',
    image: '/images/engineering.webp',
    applications: [
      'Jewellery pattern development',
      'Investment-casting patterns',
      'Detailed visual models',
      'Design verification',
    ],
    materials: 'Wax and photopolymer options are selected for the downstream application.',
    consideration:
      'Confirm the casting workflow, dimensions and finishing requirements before production.',
    steps: [
      'Share the pattern and casting requirements.',
      'Review detail, supports and material.',
      'Agree on preparation and production.',
    ],
  },
];

export type Product = {
  slug: string;
  name: string;
  category: string;
  image: string;
  description: string;
  features: string[];
  specs: [string, string][];
  brochure: string;
  source: string;
};
const client = 'https://shapetechsolutions.in/wp-content/uploads/';
export const products: Product[] = [
  {
    slug: 'form-4',
    name: 'Formlabs Form 4',
    category: 'Resin printer',
    image: '/images/form4.webp',
    description:
      'A professional resin printing platform for detailed prototypes and application-led materials. Discuss the printer, wash/cure workflow and consumables as one setup.',
    features: [
      'Professional resin workflow',
      'Application-specific material options',
      'Printer and post-processing advice',
    ],
    specs: [
      ['Technology', 'Low Force Display™ resin printing'],
      ['Application', 'Detailed models and prototypes'],
      ['Configuration', 'Discuss materials and post-processing'],
    ],
    brochure: client + '2025/02/FORM-4.pdf',
    source: 'https://formlabs.com/3d-printers/form-4/',
  },
  {
    slug: 'artish-300-pro',
    name: 'Artish 300 Pro',
    category: 'FDM printer',
    image: '/images/artish300.webp',
    description:
      'An enclosed FDM platform for prototyping, fixtures and everyday engineering development. A practical option when introducing printing into a workshop or lab.',
    features: ['Enclosed build chamber', 'Direct-drive extrusion', 'Material selection support'],
    specs: [
      ['Technology', 'FDM / FFF'],
      ['Extrusion', 'Single extrusion, direct drive'],
      ['Build volume', '300 × 300 × 300 mm (current manufacturer specification)'],
      ['Filament diameter', '1.75 mm'],
    ],
    brochure: client + '2025/02/Artish-300-Pro.pdf',
    source: 'https://www.go3d.in/3d-printers/artish-300-pro/',
  },
  {
    slug: 'artish-700',
    name: 'Artish 700',
    category: 'FDM printer',
    image: '/images/artish700.webp',
    description:
      'A larger-format FDM option for teams working with larger models, patterns and tooling. Plan the installation around your parts, materials and available space.',
    features: ['Larger-format printing', 'Enclosed construction', 'Setup and application guidance'],
    specs: [
      ['Technology', 'FDM / FFF'],
      ['Build volume', '700 × 500 × 500 mm'],
      ['Application', 'Larger models, patterns and fixtures'],
      ['Installation', 'Configuration confirmed with quotation'],
    ],
    brochure: client + '2026/02/Artish-700n.pdf',
    source: 'https://www.go3d.in/3d-printers/artish-700/',
  },
  {
    slug: 'bx-1200',
    name: 'BX 1200',
    category: 'Large-format printer',
    image: '/images/bx1200.webp',
    description:
      'Large-format additive manufacturing for applications where scale is part of the brief. Discuss your build envelope and production workflow before selecting a configuration.',
    features: [
      'Large-format platform',
      'Engineering and pattern applications',
      'Installation planning support',
    ],
    specs: [
      ['Technology', 'FDM / FFF'],
      ['Application', 'Large models and patterns'],
      ['Build volume', '1150 × 1000 × 1200 mm (current manufacturer specification)'],
    ],
    brochure: client + '2026/02/BX-1200n.pdf',
    source: 'https://www.go3d.in/3d-printers/bx-1200/',
  },
  {
    slug: 'peel-3',
    name: 'Peel 3',
    category: '3D scanner',
    image: '/images/peel3.webp',
    description:
      'A handheld scanning option for capturing physical objects in a digital workflow. Talk through object size, surface and the software you use before choosing a scanner.',
    features: [
      'Handheld scanning',
      'Physical-to-digital workflows',
      'Software and application guidance',
    ],
    specs: [
      ['Type', 'Handheld 3D scanner'],
      ['Applications', 'Digitisation and reverse-engineering workflows'],
      ['Package', 'Hardware and software confirmed with quotation'],
    ],
    brochure: client + '2025/02/Peel3D.pdf',
    source: 'https://store.peel-3d.com/products/peel-3/',
  },
];

export type Study = {
  slug: string;
  title: string;
  category: string;
  image: string;
  intro: string;
  challenge: string;
  approach: string[];
  review: string;
  process: string;
};
export const studies: Study[] = [
  {
    slug: 'manufacturing-fixture',
    title: 'A fixture built around the job.',
    category: 'Engineering',
    image: '/images/jigs.webp',
    intro:
      'An application study in using printed tooling to locate a component consistently during a repeatable workshop task.',
    challenge:
      'A standard clamp does not always locate an irregular part reliably. A fixture needs to match the workpiece while allowing access for the task.',
    approach: [
      'Define the contact faces, access points and forces involved.',
      'Create a fixture concept with clearances for handling and assembly.',
      'Print an initial version, check the fit and revise the locating features.',
    ],
    review:
      'Evaluate locating repeatability, loading, wear and operator access before putting the fixture into regular use.',
    process: 'fdm',
  },
  {
    slug: 'functional-prototype',
    title: 'Check the fit before the commitment.',
    category: 'Prototypes',
    image: '/images/end-use.webp',
    intro:
      'An application study in moving from a digital component to a physical fit and assembly check.',
    challenge:
      'A design can look complete on screen while leaving questions about interfaces, clearances and how it feels in use.',
    approach: [
      'Identify the interfaces that need a physical check.',
      'Choose a process based on geometry, finish and the test itself.',
      'Build and measure the prototype, then document changes for the next iteration.',
    ],
    review:
      'A fit-check prototype informs a design decision. Material strength and final production performance require their own validation.',
    process: 'sls',
  },
  {
    slug: 'detailed-presentation-model',
    title: 'Make the detail tangible.',
    category: 'Design',
    image: '/images/engineering.webp',
    intro:
      'An application study in preparing a detailed physical model for a design review or presentation.',
    challenge:
      'Fine features need to survive production and handling while showing the important aspects of the design clearly.',
    approach: [
      'Review the scale and strengthen features that become too small.',
      'Choose a detailed printing process and plan visible support areas.',
      'Discuss surface preparation, assembly and display requirements.',
    ],
    review:
      'Review the final model against the presentation brief, with particular attention to visible surfaces and delicate features.',
    process: 'sla',
  },
];

export const gallery = [
  {
    id: 'fixture',
    title: 'Custom locating fixture',
    category: 'Engineering',
    image: '/images/jigs.webp',
    detail: 'Printed tooling application · material selected to suit the task',
    service: 'fdm',
  },
  {
    id: 'functional',
    title: 'Functional component',
    category: 'Prototypes',
    image: '/images/end-use.webp',
    detail: 'Component example · fit, geometry and intended use guide the process',
    service: 'sls',
  },
  {
    id: 'detail',
    title: 'Engineering geometry',
    category: 'Design',
    image: '/images/engineering.webp',
    detail: 'Detailed geometry example · design review and model making',
    service: 'sla',
  },
  {
    id: 'resin',
    title: 'Resin printing workflow',
    category: 'Process',
    image: '/images/resin.webp',
    detail: 'Process reference · printing and post-processing',
    service: 'sla',
  },
  {
    id: 'filament',
    title: 'Layer by layer',
    category: 'Process',
    image: '/images/printing.webp',
    detail: 'FDM process photograph · filament deposition',
    service: 'fdm',
  },
  {
    id: 'platform',
    title: 'Professional resin platform',
    category: 'Equipment',
    image: '/images/form4.webp',
    detail: 'Formlabs Form 4 · equipment reference',
    service: 'sla',
  },
];

export const faqs = [
  [
    'Which file formats can I share?',
    'STL, STEP/STP, 3MF and PDF are useful starting points. If you only have a sketch or a physical part, describe what you need and we can discuss the next step.',
  ],
  [
    'Can you help me choose a printing process?',
    'Yes. Tell us about the part’s purpose, dimensions, quantity, finish and operating conditions. We will discuss a suitable process and material before quoting.',
  ],
  [
    'Can I order one prototype?',
    'Share the requirement, even if it is for a single model. Feasibility and pricing depend on the part, material and process.',
  ],
  [
    'How long will the project take?',
    'Production and delivery dates are confirmed with your quotation. Geometry, quantity, material availability and finishing all affect the schedule.',
  ],
  [
    'Do you supply printers and materials?',
    'We can discuss printer and scanner options, filaments, resins and printing-lab setups alongside printing services.',
  ],
  [
    'How do I get a quotation?',
    'Use the quote form to describe your requirement, or call the Ludhiana team. A quotation follows a review of the details; submitting the form does not place an order.',
  ],
] as const;
