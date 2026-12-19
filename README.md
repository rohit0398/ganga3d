# Ganga3D

A minimal, product-led marketing website for Ganga3D, Ludhiana. Built with Next.js App Router, React and TypeScript. Includes service/product detail pages, application studies, gallery, original articles, contact and contextual quotation flows.

## Run locally

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open **http://127.0.0.1:3000** (localhost also works on hosts with IPv4 localhost resolution). The supplied example environment uses local development storage. Local enquiries are saved in `.cache/local-leads.json` and do not contact Telegram. Local mode is explicitly rejected on Vercel and in production builds.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

The production build can render the public website without integration secrets. Its enquiry endpoints require real configuration and fail closed when it is missing. Production start does not enable the local storage adapter.

## Lead system

The API validates on the server, checks allowed origins, caps streamed request size, verifies Turnstile and applies distributed sliding-window IP/contact limits. A single PostgreSQL statement creates the enquiry, attaches owned verified files and creates its notification record atomically. Idempotency keys prevent duplicate leads on retries. Telegram delivery uses an expiring database claim and persisted success/failure state.

There are no cron jobs or scheduled workers. A Telegram notification is attempted immediately after each saved enquiry. Failed or interrupted attempts remain recorded for manual review; nothing automatically retries them. Retention cleanup is manual for now.

Optional CAD uploads use constrained direct-to-S3 uploads into quarantine, a mandatory external inspection service, then a fresh private key containing exactly the bytes that passed inspection. Uploads stay hidden unless enabled. The text-only quote form is complete without them.

See [deployment and operations](docs/deployment.md) for environment variables, migrations, S3/scanner requirements, monitoring, retention and notification recovery. Credentials and a final domain have not been supplied or provisioned by this implementation.

## Content editing

- `src/config/site.ts`: brand and confirmed contact details.
- `src/content/catalog.ts`: services, products, application studies, gallery and FAQ.
- `src/content/articles.ts`: article metadata and original content.
- `src/app/globals.css`: visual tokens and responsive layouts.
- `docs/asset-sources.json`: client image provenance.

Images come from the client website under the user's reuse authorization. Supplier and stock images illustrate equipment/processes; they are not presented as Ganga3D facility photographs. Application studies are explicitly illustrative, with no invented customers or measured outcomes. Replace them with documented client projects as those records become available. Review supplier rights, current product configurations, business terms and privacy copy before publication.

## Verification

`npm test` exercises real PostgreSQL behavior using PGlite: atomic writes, concurrent retries, upload ownership, worker leases and recovery. Security and upload tests cover request boundaries, challenge verification, Redis failure behavior and inspection rejection. `scripts/smoke.mjs` checks every sitemap page, image responses and the local API contract against a running dev server. Playwright browser scenarios are included for CI under `tests/e2e/`; local browser review is also recorded in [verification](docs/verification.md).

Webpack is selected explicitly because Turbopack junction creation was blocked by this Windows workspace's filesystem permissions. Dependencies are pinned and the lockfile is committed-ready. No repository or public deployment has been created.
