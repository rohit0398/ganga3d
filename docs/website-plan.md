# Ganga3D website plan

Status: researched proposal, 18 December 2026. Read with [reference audit](./reference-audit.md) and [production specification](./production-spec.md).

## 1. Goal and positioning

Build a credible marketing and enquiry website for Ganga3D in Ludhiana. The main outcome is a qualified printing enquiry; secondary outcomes are printer/scanner purchases, materials enquiries and lab-setup discussions. The client's [existing About page](https://shapetechsolutions.in/about/) supports this combined offer.

The audience includes manufacturing and product-development teams, engineers, architects, jewellery/design businesses, educational institutions and students. Organize the site around their applications and purchasing questions. Geography beyond Ludhiana must be confirmed before promising delivery coverage.

Working homepage copy, subject to capability confirmation:

> 3D printing, from prototype to finished part.
>
> Printing services, printers and materials for businesses, designers and students. Speak with our team in Ludhiana about your next project.

Primary CTA: **Get a quote**. Secondary: **Explore services**. Equipment pages use **Enquire about this printer** or **Request a demonstration**, with the selected model carried into the form.

## 2. Visual direction

Keep the familiar industrial presentation of the [legacy STPL 3D page](https://www.stpl.com/3d/): clear navigation, prominent product imagery, a process explanation, services, projects and enquiry opportunities. Express it through a quieter black-and-white system.

| Element | Proposed specification |
| --- | --- |
| Palette | White `#FFFFFF`, near-black `#171717`, light gray `#F5F5F3`, borders `#DEDEDA`; accessible darker gray for secondary text. |
| Color in images | Preserve accurate material/product colors. Black-and-white branding does not require desaturating every photograph. |
| Type | One neutral sans-serif family, self-hosted. Test Source Sans 3 against actual copy and product labels. Body 16–18 px; desktop hero 44–56 px; section titles 28–36 px. |
| Layout | Approximately 1200 px maximum content width; 24–32 px gutters on desktop, 20 px on mobile; consistent columns and alignment. |
| Spacing | About 64–88 px between desktop sections, 40–56 px on mobile; tighter spacing inside related content. |
| Surfaces | Thin dividers, mostly square corners, compact buttons. Service grids may use open columns rather than enclosing every item in a card. |
| Photography | Actual printed parts, machinery, workshop and process close-ups. Pair each photograph with a useful caption. |
| Motion | Short hover/focus transitions, optional restrained reveal; honor reduced-motion preferences. Keep content visible without animation JavaScript. |
| Header | Slim black contact strip, white logo/navigation row, one strong quote button. Sticky navigation with anchor offsets. |

Avoid ornamental gradients, floating abstract shapes, excessive pill badges, animated counters, scroll hijacking, automatically rotating hero slides and repeated vague sales slogans. Show the material, work and process clearly. Keep headline copy as selectable HTML rather than text baked into banners.

## 3. Navigation and page scope

Desktop navigation: **Services · Products · Our work · Blog · About · Contact · Get a quote**. “Our work” contains Case studies and Gallery. Mobile uses a simple accessible disclosure menu with the same destinations. A mobile call/quote bar may appear if it does not obscure content or form controls.

| Route | Launch purpose and content |
| --- | --- |
| `/` | Main marketing page and introduction to both service and equipment enquiries. |
| `/about` | Ganga3D story, team/facility, support approach and verified partnerships. |
| `/services` | Process comparison, applications, materials guidance, workflow and quote CTA. |
| `/services/[slug]` | Reusable detail pages for FDM, SLA, SLS and MJP, after capability review. |
| `/products` | Enquiry catalog with printers, scanners, materials and setup categories. |
| `/products/[slug]` | Verified model information, specifications, authorized images/brochure and model-specific enquiry. |
| `/case-studies` | Project index with useful categories and client-approved project summaries. |
| `/case-studies/[slug]` | Challenge, process, material, solution, evidence and related work. |
| `/gallery` | Categorized project images with accessible lightbox and captions. |
| `/blog` | Practical articles on processes, applications, materials and design preparation. |
| `/blog/[slug]` | Reusable article template, including an original Infinity Cube article if commissioned. |
| `/contact` | Short general enquiry form, both phone numbers, email, address, directions link and confirmed hours. |
| `/quote` | Dedicated, contextual printing/equipment quote form with optional private file upload. |
| `/thank-you` | Receipt guidance after a saved enquiry; excluded from search. No contact details in URL. |
| `/privacy`, `/terms` | Actual business, enquiry, data-handling and service information, reviewed before launch. |
| Not-found page | Useful navigation and contact path. |

The site has a small set of reusable templates, rather than individually coded pages for each item. Do not reproduce STPL's unrelated diamond/laser/corporate sections. Individual industry landing pages can follow when there is enough unique evidence and content.

## 4. Homepage composition

1. **Header and hero.** Brand, direct contact and clear offer; one strong workshop/part photograph. Put “Get a quote” above the fold on desktop and mobile.
2. **Why 3D printing.** Three concise application benefits with actual examples: test a design, make a custom fixture, produce a small batch. Add a short introduction to Ganga3D.
3. **How your project moves forward.** Share a drawing or requirement → discuss process/material and receive a quote → approve production and delivery. Quote times and production dates are confirmed per project.
4. **Services.** Show FDM, SLA, SLS and MJP when confirmed; explain what each helps make. Group applications such as prototypes, architecture, jigs/fixtures and art below them. Link to the comparison page.
5. **Selected work.** Three genuine projects, using large images and brief challenge/outcome captions. Link to Case studies and Gallery.
6. **Printers, scanners and materials.** A compact equipment section, with a clear enquiry route and brochure access. Printing enquiries remain easy to find.
7. **Industries and company proof.** Practical applications plus real workshop/team images. Include client logos or partner marks only when authorized and current.
8. **From the blog and common questions.** Two or three useful articles; answer file formats, process selection, minimum quantity and how quotations work. Short, specific answers.
9. **Project enquiry and footer.** Compact form, phone/email alternative and verified location. Include legal links and navigation.

If real project evidence is not ready, keep internal drafts of the case-study templates and replace the homepage project block with clearly identified application examples. Launch case studies once client records are approved; never fill the gap with STPL projects presented as Ganga3D work.

## 5. Supporting page behavior

**Service pages:** lead with suitability, show a real sample, explain material options and constraints, then include application examples and a contextual quote action. Treat material/process numbers as verified catalog data. State partner delivery accurately where relevant.

**Products:** candidate models from the [client catalog](https://shapetechsolutions.in/projects/) are Form 4, Artish 300 Pro, Artish 700, BX 1200 and Peel 3. Verify current supplier information before copying specifications. The homepage also names Artish 500; resolve that mismatch. Publish current brochure links with file type and size. Price is by enquiry unless the business supplies an approved price list. No cart or checkout is needed for this release.

There is also a specification discrepancy: Artish 300 Pro's listed build height differs between the client page and [GO3D's current page](https://www.go3d.in/3d-printers/artish-300-pro/). Resolve the exact supplied revision before publishing the comparison table. Record a source and verification date for each product entry.

**Case studies:** use one substantive template. Require at least a challenge, process/material, real photographs, client permission and an evidence-backed result. Show measurements only when recorded. Prefer three complete stories to many thin entries.

**Gallery:** start with All, Prototypes, Engineering, Architecture, Art and Jewellery, adjusted to the actual asset set. Use a stable grid, not a constantly rearranging layout. Lightbox supports keyboard navigation, Escape, visible controls, focus return and image descriptions. Every item can carry context to the quote page.

**Blog:** publish three to five useful original articles for launch. Suggested topics: choosing FDM/SLA/SLS; preparing files for a quote; jigs and fixtures; selecting materials; Infinity Cube as an attributed maker example. Technical review is required. Use an author/editor, real publication date and descriptive images. The [reference Infinity Cube article](https://www.stpl.com/3d/infinity-cube.html) establishes an editorial format, not a product to invent.

**Contact and quote:** separate short general contact from detailed project qualification, sharing one backend and validation system. Confirm the applicable next step on success; do not claim an automatic price or order confirmation.

## 6. Reusable content and components

Keep structured business data in one configuration: name, contacts, address, domain, social links, opening hours and CTA defaults. Store services, products, project records, gallery items and article metadata as typed collections; longer articles can use repository-owned MDX. Validate slugs, references, image dimensions, publication status and required evidence at build time.

Components: site header/footer, container, section heading, button/link variants, responsive image/caption, service row, specification table, project preview, article preview, breadcrumb, FAQ disclosure, gallery/lightbox, contact block and contextual lead form. Use design tokens for colors, spacing, typography and borders. Separate integration adapters from UI.

Start with repository-managed content for a small launch team. Keep a content-provider interface so a CMS can be added later without replacing the page templates. If nontechnical staff need frequent publishing, decide that before implementation rather than adding an unused CMS.

## 7. Content and asset preparation

Needed for a credible first release:

- Logo or approved wordmark direction; domain and any existing brand guidelines.
- One strong hero image, 8–12 project/process photographs, team/workshop images, and authorized supplier images. These are proposed asset counts, not research findings.
- Three real project briefs and client permissions, or agreement to keep those pages as drafts initially.
- Current product brochures and confirmation of service processes, materials, partner delivery and availability.
- Verified operating hours, service area, warranty/support information and an achievable quote-response target.
- Business-reviewed privacy/terms copy and the person responsible for handling enquiries.

Use the supplied phones as separate clickable `tel:` links: `+917837218919` and `+919653650123`. Use `mailto:printofy3d@gmail.com`. Confirm the WhatsApp-enabled number before adding that channel. Keep map loading user-initiated and verify the pin corresponds to the address; a directions link is sufficient initially.

## 8. Build sequence and review points

| Stage | Concrete deliverable | Completion criteria |
| --- | --- | --- |
| 1. Content and design foundation | Final route/content inventory, design tokens, desktop/mobile hero and one service section. | Business facts traced to sources; visual density and photography match the intended restrained industrial style. |
| 2. Reusable site | Homepage and all page templates, responsive header, gallery and article/product layouts. | Navigation works; templates consume typed content; no invented proof or dead placeholder links. |
| 3. Lead system | Contact/quote forms, uploads, validation, persistence, Telegram delivery/recovery and analytics. | Failure-path tests pass; saved enquiries survive notification failure; preview cannot notify the production group. |
| 4. Content and quality | Actual approved content, metadata, accessibility, performance and browser verification. | Required launch evidence and checks in the production specification pass. |
| 5. Vercel release | Reviewable preview, configured production environment, operational handover. | End-to-end enquiry verified in the intended environment; deployment/rollback procedure documented. Production publication is a separate action. |

The first implementation milestone should be the homepage visual foundation plus reusable header/footer, followed by one service, one project and one product template. Establish the visual system before multiplying content pages.
