# Ganga3D reference audit

Research date: 18 December 2026. This is a planning deliverable; no application or deployment has been created.

## Research coverage

Reviewed the legacy STPL 3D homepage, its case-study detail page, Infinity Cube article and gallery; the newer STPL3D homepage and services page; and the client's ShapeTech/Printofy homepage, About, Services, Products and Contact pages. STPL layouts were also inspected in a desktop browser. ShapeTech content was readable through web extraction, but its browser view stopped at a verification/loading screen, so its rendered layout was not fully assessed.

The supplied `https://solution.mechatronlab.com/` reference did not resolve in the browser and was inaccessible through web research. Its specific layout, typography and interactions remain unverified. The requested black-and-white direction can still be specified independently.

## What each reference contributes

| Reference | Observed structure or content | Application to Ganga3D |
| --- | --- | --- |
| [STPL legacy 3D homepage](https://www.stpl.com/3d/) | Broad image banner, introductory explanation, three-step process, company information, applications, eight service categories, projects and editorial content. White content areas with dark navigation accents. | Main structural reference: explain the work, show examples, and offer an enquiry at useful points. Simplify the corporate navigation to this business. |
| [STPL case study](https://www.stpl.com/3d/case-study.html) | A project detail page, despite the generic filename. Organizes project information into industry, client context, challenge, solution and result; includes related projects. | Use an index plus reusable detail template. Clearly separate actual client work from general application examples. |
| [Infinity Cube](https://www.stpl.com/3d/infinity-cube.html) | An educational maker article describing a reflective illuminated cube and crediting Michael Laws/Teaching Tech. It is presented with blog navigation. | Place under Blogs, with original writing and creator attribution if this topic is used. It is not evidence of a Ganga3D product or completed project. |
| [STPL gallery](https://www.stpl.com/3d/gallery.html) | Image links covering varied printed objects, with limited descriptive context. | Preserve the visual portfolio but add project names, process/material where known, useful categories and a quote action. |
| [New STPL3D](https://stpl3d.com/) | More prominent printer/material navigation, industry coverage, project links, testimonials, direct contact and an upload link. | Secondary reference for showing both services and equipment without obscuring the main enquiry journey. |
| [STPL3D services](https://stpl3d.com/services.html) | Describes processes and their material/application fit. | Borrow the comparison approach; publish only processes and specifications available through Ganga3D. |

Observed legacy weaknesses to address: navigation includes unrelated business divisions; hero messaging is embedded in artwork; some content areas appeared empty during inspection; image descriptions are repetitive; contact paths vary across pages. These are observations from the inspected state, not a complete technical audit of STPL.

## Client content becomes the business source

The user confirmed Ganga3D as the new brand and authorized using the client's existing site as a content source. It currently presents itself as Printofy3D. We should rewrite that content under the new brand while keeping technical and commercial facts traceable.

| Client source | Facts or content available | Treatment |
| --- | --- | --- |
| [About](https://shapetechsolutions.in/about/) | Printing services, printer/lab setups, filaments and resins; industries and students as audiences; named channel partnerships. | Supports a combined services/equipment business. Reconfirm partnership status and brand usage before publishing badges or authorized-dealer language for Ganga3D. |
| [Services](https://shapetechsolutions.in/services/) | FDM, SLS, SLA and MJP; applications include prototypes, architectural models, jigs, art and automotive work. | Build the service taxonomy from this source. Confirm which processes are in-house versus delivered through partners. Avoid converting general medical examples into claims of certified medical production. |
| [Products](https://shapetechsolutions.in/projects/) | Form 4, Artish 300 Pro, Artish 700, BX 1200 and Peel 3 scanner; brochure links. | Start an enquiry catalog with these as candidate entries. Verify current models, brochures, availability, warranty and specifications with the supplier. |
| [Homepage](https://shapetechsolutions.in/) | Benefits, consultation CTA and product highlights. | Rework into shorter, concrete copy. The Artish 500 home highlight does not match the dedicated product list; resolve before publishing it. |
| [Contact](https://shapetechsolutions.in/contact-us/) | Same address, two numbers and email supplied by the user. Also lists opening hours and a map link. | Use confirmed contact data immediately in the plan. Treat hours and map/business-profile branding as items to reconfirm. |

Confirmed contact record:

- Brand: Ganga3D.
- Address: 1201/1, Janta Nagar, Bhagwan Chowk, Ludhiana.
- Primary phone: +91 7837218919.
- Secondary phone: +91 9653650123.
- Email: printofy3d@gmail.com.

The original websites remain references, not sites to redirect or modify. A new Ganga3D domain does not justify redirecting ShapeTech pages without an explicit migration decision.

## Content gaps and decisions

1. The combined services/equipment offer is supported by the client site. Prioritize printing enquiries, with a second route for printer, scanner, material and lab-setup enquiries.
2. No substantiated client case studies were found in the pages reviewed. STPL's customer stories, photographs, delivery results and testimonials must not become Ganga3D credentials. Prepare templates and request real project records.
3. Use client-owned photographs and authorized supplier assets. Record source, permission, subject and alt text. Existing stock-image labels on the client site mean we should check asset provenance rather than assume every image depicts its facility.
4. No delivery guarantee, machine tolerance, production capacity, customer count, price or qualification is approved merely because it appears in a reference.
5. Ludhiana is confirmed. Nationwide delivery, geographic coverage, opening hours and quote response targets need business confirmation.
6. Infinity Cube remains an editorial topic unless the client confirms a commercial offer. Do not copy the third-party article or imply ownership of its design.

### Supplier cross-check

The client's Artish 300 Pro entry gives a 300 × 300 × 320 mm build volume, while [GO3D's current model page](https://www.go3d.in/3d-printers/artish-300-pro/) gives 300 × 300 × 300 mm. This may reflect a revision or stale reseller copy; obtain the applicable supplied model's current datasheet before publishing specifications. The discrepancy is a concrete reason to verify product tables rather than migrate them verbatim.

Use the [official Formlabs Form 4 page](https://formlabs.com/3d-printers/form-4/) and [Peel 3 supplier page](https://store.peel-3d.com/products/peel-3/?setCurrencyId=1) as technical cross-checks for those entries. Manufacturer pages establish model information, not Ganga3D's stock, dealership status, local price or delivery promise.

## Technical research that changes the plan

| Finding | Planning consequence |
| --- | --- |
| [Vercel custom events](https://vercel.com/docs/analytics/custom-events) currently require Pro or Enterprise. | Budget for Pro and verify plan entitlements before selecting the conversion dashboard. |
| [Turnstile](https://developers.cloudflare.com/turnstile/get-started/) requires server verification; tokens expire and are single-use. | Verify hostname/action on the server; refresh challenges after expiry or a failed submission. |
| [Upstash rate-limit features](https://upstash.com/docs/redis/sdks/ratelimit-ts/features) include timeout behavior that can allow requests. | Explicitly handle timeout results; do not assume SDK success always means the request passed a real limit check. |
| [Vercel background work](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package) remains bounded by invocation duration. | Use persisted notification jobs; an after-response task alone is insufficient recovery. |
| [Vercel Cron guidance](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) describes missed/duplicate runs and no automatic retry of failed invocations. [Schedules](https://vercel.com/docs/schedules) is currently Beta and intended to replace Cron Jobs. | Keep notification scheduling behind an adapter; use database job state and leases. Select a stable launch mechanism rather than relying on a Beta feature for correctness. |
| [Telegram API](https://core.telegram.org/bots/api#sendmessage) limits message length and exposes flood-control retry timing. | Send a compact escaped summary, apply timeouts and respect retry timing. |
| [Function limits](https://vercel.com/docs/functions/limitations) depend on runtime/configuration; direct uploads avoid passing large files through the function. | CAD files upload directly into private object storage. Never put them in a JSON enquiry payload. |

Recommendations and numeric budgets in the accompanying plans are project proposals, not capabilities verified on a built application.
