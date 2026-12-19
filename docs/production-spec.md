# Ganga3D production specification

Status: proposed implementation requirements, not a report of implemented features. Research date: 18 December 2026.

## Architecture and hosting

Recommended foundation: Next.js App Router with TypeScript, a pinned supported stable release and compatible React; Tailwind or scoped CSS using shared tokens; Zod for runtime schemas; PostgreSQL for leads and notification jobs; Upstash Redis for distributed rate limiting; Cloudflare Turnstile for spam protection; server-only Telegram Bot API adapter; Vercel Web Analytics and Speed Insights. Use a lightweight Postgres schema/migration tool such as Drizzle.

Pre-render marketing/content pages wherever possible. Limit client JavaScript to navigation, gallery, form and measurement interactions. Run lead APIs on the Node.js runtime close to the selected data region. Use a serverless-compatible database driver or pooled connection; [Neon's driver](https://neon.com/docs/serverless/serverless-driver) is one suitable managed-Postgres option. Choose provider/region after checking the team's accounts and retention requirements.

Budget for Vercel Pro as the working deployment tier. Custom analytics events currently need [Pro or Enterprise](https://vercel.com/docs/analytics/custom-events); verify actual pricing and usage allowances when provisioning. Account separately for database/backups, Redis, storage/inspection, monitoring, domain and any later email/CMS service; configure usage budgets before launch.

## Proposed repository shape

```text
src/app/                    route files, metadata, API handlers
src/components/ui/          visual primitives
src/components/site/        navigation, sections and content displays
src/features/leads/         forms and shared public validation schema
src/server/leads/           persistence, abuse checks and idempotency
src/server/notifications/   Telegram adapter and outbox worker
src/server/uploads/         upload authorization and finalization
src/content/                services, products, cases, gallery, blog
src/config/                 business and public-site settings
db/                         schema and versioned migrations
tests/                      meaningful API/integration/end-to-end checks
public/                     approved public marketing assets only
docs/                       content provenance and operational runbook
```

Use `server-only` boundaries for secrets, database access and external notification clients. Do not bundle a large admin application into the public site. Initially, authorized operators can use the database provider's restricted console/export workflow and Telegram; document who reviews and follows up each lead. A custom CRM/admin interface is a later scoped feature.

## Lead form contract

Use a shared form engine with `contact`, `printing`, `equipment`, `materials` and `lab-setup` variants. The quote page first asks what the visitor needs so irrelevant fields stay hidden.

| Field | Proposed validation/behavior |
| --- | --- |
| Name | Required, trimmed, 2–100 characters; accept international names. |
| Email / phone | Require at least one contact method. Validate any supplied email; normalize phone with an international parser and India as a UI default, allowing international customers. |
| Company | Optional, maximum 150 characters. |
| Enquiry type | Required enum; never trust an arbitrary hidden string. |
| Project description | Required, 20–3000 characters for quotes; a shorter minimum can suit general contact. |
| Process/material | Optional controlled options, including “Help me choose.” |
| Quantity | Optional positive integer with a sensible business maximum. |
| Product | Optional known catalog ID, validated against the published catalog. |
| Required date | Optional valid date; clearly a request, not a promised completion date. |
| Attachments | Optional verified upload IDs belonging to this submission session. |
| Attribution | Bounded source page, CTA location and allowlisted UTM fields. No arbitrary full referral URL or query string. |
| Privacy acknowledgement | Visible notice and required acknowledgement appropriate to the business's reviewed policy. Marketing opt-in, if added, is separate and unchecked. |

Show persistent labels, examples and inline errors; focus the first invalid field and announce submission status. Preserve input on error. Button states: idle, submitting, received, retryable error and rate limited. Do not clear a form before the server confirms storage. Offer direct call/email paths when a dependency is unavailable.

## Request handling and abuse controls

Proposed `POST /api/leads` sequence:

1. Require the intended method, allowed origin and content type; enforce a streamed body-size cap around 32 KB before JSON parsing. Origin checks are one layer, not bot authentication.
2. Apply a coarse distributed IP limit before expensive external calls. Read the verified client address using the deployed platform's documented mechanism; do not trust arbitrary forwarded headers. Use keyed HMAC identifiers with short expiry instead of retaining raw IPs in analytics.
3. Validate the schema on the server, cap all strings, reject unexpected fields where practical, and use parameterized database queries. Render text as text.
4. Verify Turnstile on the server and check expected hostname/action. Tokens are [single-use and expire after five minutes](https://developers.cloudflare.com/turnstile/get-started/); handle refresh and retries explicitly. A honeypot and elapsed-time signal are supporting signals, not the sole basis for rejecting a genuine fast submission.
5. Apply a contact-based accepted-submission limit and brief content-duplicate check. Proposed initial limits: 5 attempts per IP per 10 minutes, 20/day; 3 accepted enquiries per normalized contact per hour. Tune after observing real traffic and shared-office networks.
6. Validate upload ownership/completion, and then transactionally save the lead and its notification-outbox row.
7. Return an opaque receipt only after commit. Start a bounded immediate notification attempt; a scheduled worker recovers jobs left pending.

Use Redis or equivalent shared state, never an in-process Map as the authoritative limit across Vercel instances. Handle [Upstash timeout results](https://upstash.com/docs/redis/sdks/ratelimit-ts/features) explicitly. On limiter/database/challenge-verification outage, return a retryable service-unavailable result rather than silently disabling protection or claiming receipt. Preserve the visitor's input and provide the published contact alternatives.

Return field errors for invalid input, `413` for oversized bodies, `429` with `Retry-After` for limits, and a generic retryable response for dependency failure. No stack traces, integration errors or secrets in browser responses.

## Idempotency and notification recovery

Generate a submission UUID on the client and retain it through retries. Store an HMAC fingerprint of the normalized business payload with the idempotency record, excluding transient challenge/upload-authorization tokens; enforce a unique key in Postgres. Repeating a key with the same payload returns the same receipt; changing the payload with that key is rejected. Check an existing matching receipt before asking a completed request to redeem its Turnstile token again. New writes still require a fresh verified token. Keep any bearer-style receipt secret unguessable and never expose lead data through a public lookup endpoint.

```mermaid
flowchart LR
  A[Contact or quote form] --> B[Validate and protect]
  B --> C[Save lead and job together]
  C --> D[Confirm receipt to visitor]
  C --> E[Attempt Telegram notification]
  F[Scheduled recovery worker] --> E
  E --> G[Record sent or retry state]
  G --> F
```

Suggested persistence:

- `leads`: opaque ID, type, contact fields, project fields, bounded attribution, policy version, created timestamp and follow-up status.
- `lead_submissions`: unique idempotency key, payload HMAC, lead reference, receipt and expiry.
- `lead_attachments`: lead/session reference, private object key, declared and verified format, size, scan status and deletion date.
- `notification_jobs`: unique lead/channel pair, state, attempt count, next attempt time, lease expiry and redacted last error.

Write the lead and notification job in the same transaction. Claim due jobs atomically with expiring leases; do not hold a database transaction open during a network request. On success store Telegram's message ID. On failure schedule bounded exponential backoff, honoring Telegram's retry timing; mark terminal failures for operator review and alert through an independent monitoring channel.

[After-response work](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package) can improve the normal path but is not a durable queue. For launch, a protected Vercel Cron worker can scan persisted due jobs every minute on the selected paid tier; document its known missed/duplicate-run behavior and build recovery into job state. Keep the scheduler adapter replaceable: the newer [Vercel Schedules](https://vercel.com/docs/schedules) is currently Beta. Reassess it before implementation rather than making correctness depend on a Beta-specific API. [Cron documentation](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) covers authorization and best-effort delivery.

Telegram delivery is at least once. An upstream timeout after Telegram accepted a message can create a duplicate on retry; the stable lead ID lets sales recognize it. Do not promise exactly-once delivery.

Telegram messages should contain the lead ID, enquiry type, name, contact method, selected service/product and a bounded summary. Use plain text or correctly escape formatting; stay within [Telegram's message constraints](https://core.telegram.org/bots/api#sendmessage). Bot tokens and fixed destination chat IDs stay server-side. Do not permit visitors to choose the destination. Do not send CAD files, public file URLs, raw IPs or full confidential briefs into the group. The user's request authorizes building this integration; sending real test messages should wait until the target group and test environment are configured.

## Optional private CAD upload in the launch design

Include optional upload UX on the quote page, with text-only submission always available. Enable it only after the private storage and inspection path pass verification. Recommended design: scoped direct-to-storage uploads, such as [Vercel Blob client uploads](https://vercel.com/docs/vercel-blob/client-upload), to a private store. Files bypass function payload limits; the API only authorizes and finalizes the upload. See [Vercel limits](https://vercel.com/docs/functions/limitations).

Proposed starting policy: up to 3 files, 25 MB each; STL, STEP/STP, 3MF and PDF. Confirm these formats and limits with the team. Restrict issuance by session, challenge and separate upload rate limits; use random object names and short-lived scoped tokens. Check object existence, size, ownership and actual format on finalization. Extension and browser MIME type alone are insufficient, especially for CAD formats. Quarantine until an appropriate malware/format inspection completes; do not execute or render untrusted CAD on the application server. Serve downloads as attachments through authorized staff access, and never expose long-lived bearer links in Telegram.

Keep upload claims and final lead submission bound to the same session; protect callback/finalization endpoints with the provider's verification mechanism. Clean abandoned uploads after a proposed 24 hours, and use a business-reviewed retention period for accepted project files. If this storage/inspection work is deferred, remove the public upload control and explain that files can be arranged during follow-up; do not ship a pretend uploader.

## Analytics and lead attribution

Use [Vercel Web Analytics custom events](https://vercel.com/docs/analytics/custom-events) and [Speed Insights](https://vercel.com/docs/speed-insights) for the initial stack. Add GA4/advertising pixels only when the marketing team has a campaign requirement and the relevant consent behavior is defined.

| Event | Measurement purpose |
| --- | --- |
| `quote_cta_click` | CTA position and destination effectiveness. |
| `lead_form_start` | Form engagement by type and source. |
| `lead_submit_success` | Server-confirmed saved enquiry, emitted once per accepted submission. |
| `lead_submit_error` | Coarse failure reason only; no form contents. |
| `phone_click`, `email_click` | Contact intent; these do not prove a completed conversation. |
| `brochure_download` | Model interest with approved public asset ID. |
| `case_study_view`, `gallery_quote_click` | Evidence content contributing to enquiry journeys. |

Allow only public taxonomy values such as service, product slug and CTA placement. No names, emails, phone numbers, message text, filenames, receipt tokens or unfiltered query strings in analytics. Sanitize page URLs/referrers before capture, and validate the provider behavior in preview. Persist bounded campaign attribution with the lead under the reviewed privacy policy; optional tracking storage follows the chosen consent rules. Disable production tracking/notifications in previews. Count the database's accepted unique leads as the reliable conversion total; analytics blockers and missing consent make event dashboards incomplete.

Business reporting: leads by type/source, form completion, qualified-lead share, time to first response and eventual quote/order outcome. Sales qualification and revenue need an explicit human/CRM workflow; page analytics cannot infer them. Set conversion targets after collecting a baseline.

## SEO, accessibility and performance

Use unique page metadata/canonicals, share images, descriptive routes, sitemap, robots directives and internal links. [Next.js metadata APIs](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) support these. Keep previews protected and `noindex`; receipt pages and drafts must not enter the sitemap. Validate schema against visible facts: Organization, actual LocalBusiness details, BreadcrumbList, Article and product information when complete. [Structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) helps describe content; it does not guarantee rich results. Do not fabricate ratings, prices or availability.

Build for [WCAG 2.2 AA](https://www.w3.org/WAI/WCAG22/quickref/): semantic landmarks, keyboard operation, visible focus, contrast, meaningful labels, error announcements, reduced motion, accessible menus/lightbox and reflow at zoom. Verify 360 px mobile through large desktop, tablet, touch interaction and 200% zoom. Supplement automated scanning with manual keyboard checks.

Performance targets follow [Core Web Vitals](https://web.dev/articles/vitals): p75 LCP at or below 2.5 seconds, INP at or below 200 ms and CLS at or below 0.1. Those require post-launch field data. Before release, run repeatable mobile lab checks with a target Lighthouse performance score of 90+ on representative pages; distinguish that lab target from a field guarantee. Optimize responsive images, reserve media dimensions, prioritize the real hero image, subset fonts, defer video/map embeds and measure JavaScript rather than adding a large animation library by default.

## Configuration, operations and release gates

Provide `.env.example` with descriptions, never live values. Likely keys: site URL, database URL, Redis REST credentials, HMAC secret, Turnstile site/secret keys, Telegram token/chat ID, worker authorization secret, and private-storage credentials. Only intended public values use `NEXT_PUBLIC_`. Validate configuration on startup/build without printing secrets. Separate local, Preview and Production databases/challenge keys/storage and Telegram destinations.

Add a content security policy suited to the rendering strategy and Turnstile; restrict framing, MIME sniffing, referrer leakage and browser permissions. Test CSP in preview before enforcement. Protect worker routes, use timeouts for integrations, and do not expose lead listings through public APIs. Configure structured redacted logs, error monitoring, spend alerts, database backups and a restore exercise. Monitor failed submissions, notification backlog age and worker heartbeat; a Telegram outage cannot be monitored solely through Telegram.

Proposed retention starting points for business review: raw enquiry records 180 days unless actively needed; attached CAD 30 days after quotation closure; abuse keys short-lived; abandoned uploads 24 hours. Apply the accepted policy to backups/exports and notification copies as appropriate. These are operational proposals, not legal conclusions.

Required verification before calling the site production-ready:

- Typecheck, lint, production build and content-link validation pass.
- Contact and each quote variant work end to end in the intended deployment environment.
- Invalid fields, oversized payloads, cross-origin requests, expired/invalid challenges and genuine rate-limit boundaries behave correctly.
- Duplicate/retried submissions create one lead; database failure never shows false success.
- Telegram timeout, flood control, worker overlap and worker restart preserve/recover jobs; rare duplicate notification behavior is documented.
- Upload policy, ownership, private access and rejection/cleanup paths pass if uploads are enabled.
- Mobile navigation, keyboard flow, gallery, inline errors and real device/browser layouts are checked.
- No secrets or contact/message contents leak through public bundles, logs, analytics or URLs.
- Production analytics, metadata, sitemap, canonical domain and draft/preview indexing behavior are verified.
- Preview cannot write production leads or send to the production sales group.
- An authorized operator can find a saved lead and recover a failed alert; backup, incident and rollback procedures are recorded.

CI should run the meaningful checks automatically. Test backend reliability and user journeys; avoid snapshotting every decorative component. Use versioned forward-compatible migrations so application rollback does not require destructive database rollback. Launch handover includes environment setup, content editing, sales follow-up ownership, notification recovery and a short periodic review of dependencies, costs and stored personal data.
