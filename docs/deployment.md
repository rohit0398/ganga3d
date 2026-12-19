# Deployment and operations

## Current state

All page templates and the production integration code are implemented. The local preview uses a local-only enquiry adapter. A domain, production service credentials and an approved Telegram destination have not been supplied. Live Redis, Neon/PostgreSQL, Turnstile, Telegram, S3 and scanner end-to-end verification therefore remains a deployment step. No public deployment or external test lead has been sent.

## Vercel configuration

Use Node.js 24, Next.js auto-detection, `npm ci` and `npm run build`. `vercel.json` has no cron or schedule configuration. The Telegram notification attempt runs immediately after an enquiry is saved. There is no scheduled retry, heartbeat or retention worker. Set the project function region close to the managed database after choosing its region.

1. Set a canonical HTTPS `NEXT_PUBLIC_SITE_URL`. Configure the domain, HTTPS and www/apex redirect to that origin. API requests intentionally accept only that origin. Preview uses its own configured origin.
2. Set `LEADS_MODE=production`; never deploy the local example mode.
3. Provision a managed PostgreSQL database. Set `DATABASE_URL`, then run `npm run db:migrate` once from a trusted environment. Migration checksums prevent modifying an already applied migration. Use additional versioned files for schema changes.
4. Configure a dedicated Upstash Redis database using `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Limits use hashed identifiers and environment-prefixed keys. Redis failure rejects the request rather than allowing unbounded traffic.
5. Generate a random `LEAD_HMAC_SECRET` of at least 32 characters. Optionally set a separate `OPS_SECRET` of at least 32 random characters for manual operations status/private attachment downloads. Store these as server-only secrets. `OPS_SECRET` is not needed for receiving enquiries or sending the immediate Telegram notification. The former `CRON_SECRET` and cadence setting are unused and can be removed from deployment settings.
6. Create a Turnstile widget restricted to the intended hostnames. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. The expected action is `lead`; server verification checks hostname and action. Use separate preview keys and hostnames.
7. Set `TELEGRAM_BOT_TOKEN`, the fixed `TELEGRAM_CHAT_ID`, and `TELEGRAM_ENABLED=true`. The bot needs permission to send to that destination. Confirm the destination with the business before testing. Do not use the production sales group for preview automation.
8. Keep `NEXT_PUBLIC_ANALYTICS_ENABLED=false` on Hobby with the current combined pageview/custom-event integration. Enable Web Analytics/Speed Insights and this flag only for Production after confirming custom-event plan entitlements and privacy settings. URL query/hash and unknown paths are stripped before measurement. Custom events contain public taxonomy values, not enquiry text or contact information. Database totals remain the reliable accepted-lead count.
9. Run `npm run check:env` against the intended deployment environment without printing secret values. Deploy a protected preview with isolated services, then complete the live smoke checks below before production release.

The rendering build does not demand secrets, allowing design previews without backend access. The API requires configuration and responds with a clear retry/contact alternative when it cannot receive an enquiry. An environment check passing is configuration validation, not proof that credentials work.

## Preview isolation

Use a separate database or database branch, separate Redis credentials, challenge keys and Telegram group. Keep analytics disabled. Set `PREVIEW_INTEGRATIONS_CONFIRMED=true` only after verifying those destinations. Without that flag Preview rejects lead writes. Protect Preview through Vercel; its metadata and robots output are also `noindex`/disallow. Keep uploads disabled until the preview bucket and scanner are isolated as well. Never reuse live user data in tests.

## Private uploads

Uploads default to off. The complete quote form still accepts a description, quantity and application details without files.

To enable, configure an **AWS S3 private bucket**, Block Public Access, encryption at rest and credentials limited to the required bucket prefixes. Set `UPLOAD_BUCKET`, `UPLOAD_REGION`, `UPLOAD_ACCESS_KEY_ID`, `UPLOAD_SECRET_ACCESS_KEY`, `UPLOAD_SCAN_URL`, `UPLOAD_SCAN_SECRET`, then `UPLOADS_ENABLED=true`. Add CORS for the exact website origin with `POST`, required upload headers and no wildcard origins. Keep object reads private; public bucket policies are incompatible with this design.

The storage principal needs object put/get/head/delete under `quarantine/` and `accepted/`. Do not grant account-wide administration. An S3 lifecycle rule must expire quarantine objects after one day, including late uploads through an unexpired browser authorization. Configure multipart-abort cleanup if the infrastructure later enables multipart uploads. Monitor object inventory for orphaned accepted objects after interrupted finalization.

Browser authorizations expire after two minutes and restrict the exact object key, content type and maximum length. Each file requires a valid challenge. Finalization reads the file privately, checks declared size and a basic format signature, and calls the configured inspection service. Approved bytes are written to a fresh random accepted key, preventing the original browser authorization from overwriting an already scanned file.

### Inspection service contract

The endpoint must use HTTPS and accept:

```http
POST <UPLOAD_SCAN_URL>
Authorization: Bearer <UPLOAD_SCAN_SECRET>
Content-Type: application/octet-stream
X-File-Extension: stl|step|stp|3mf|pdf

<raw file bytes, at most 25 MB>
```

Success response:

```json
{"clean": true, "format": "pdf"}
```

`format` must be `stl`, `step`, `3mf` or `pdf` and match the actual inspected format (`stp` normalizes to `step`). The service must perform malware inspection and format identification; for 3MF it must verify the package structure with bounded decompression limits. It must not execute untrusted content. Any timeout, non-2xx response, nonmatching format or verdict other than explicit `clean:true` rejects the attachment. The application does not treat a ZIP signature alone as proof of a valid 3MF file. The service must complete within the configured 12-second timeout for the expected files; otherwise use a separately scoped asynchronous inspection design before enabling larger/slower workflows.

No scanner account has been provisioned. Do not enable uploads with a dummy `clean:true` endpoint. Use a vetted inspection provider or a privately operated scanner implementing this contract. Business approval should cover the selected provider's handling of project IP.

## Sales workflow

Telegram alerts contain the enquiry ID, contact method, type and a short summary. They are notifications, not the authoritative record. No CAD file or public download link is sent to the group. The database holds the accepted enquiry and attachment IDs.

Give named sales operators restricted database-console/export access through the provider. No public lead-list endpoint exists. Staff can update follow-up state through that trusted console:

```sql
UPDATE leads SET status='contacted' WHERE id='<lead UUID>';
UPDATE leads SET status='quoted' WHERE id='<lead UUID>';
UPDATE leads SET status='closed', closed_at=now() WHERE id='<lead UUID>';
```

Close time is required for closed records, so retention does not begin before the work actually closes. Designate who reviews new leads daily and who owns follow-up. A custom CRM/admin interface is outside this release.

An authorized operator can retrieve an accepted attachment from `/api/ops/attachments/<UUID>` with `Authorization: Bearer <OPS_SECRET>` using a trusted HTTP client. This is an operations credential; do not put it in a browser URL or share it with a customer. Responses are private/no-store attachment downloads. Prefer a distinct scoped staff authorization layer if this becomes a frequent multi-user workflow.

## Recovery and monitoring

The application makes one immediate notification attempt after the lead commit. The notification record is claimed with a 60-second lease to prevent duplicate processing. If that attempt fails or is interrupted, the enquiry and notification state remain in the database. There is no automatic retry, periodic scan or cleanup invocation. A new enquiry only attempts its own notification, not earlier failures.

Use the restricted database console to review notification records whose state is not `sent`. The optional `/api/ops` endpoint exposes grouped notification counts when called with `Authorization: Bearer <OPS_SECRET>`; it does not trigger delivery, run background work or expect a heartbeat. No monitoring or scheduler account is provisioned.

The `/api/jobs/notifications` and `/api/jobs/cleanup` routes have been removed. Failed alerts require manual sales follow-up using the saved enquiry. Before manually resending a Telegram summary, check whether it already arrived: a network timeout can happen after Telegram accepts a message.

The notification table and its existing schema are retained for delivery records and compatibility with databases already migrated. Resetting a notification row alone will not resend it; there is no worker to pick it up. No destructive schema migration is required for this change.

## Retention, backups and release checks

There is no automated retention job. Review inactive enquiries and unused uploaded objects manually through the restricted database/storage consoles. Coordinate file deletion with its database record and avoid deleting an active enquiry's attachment. Review the intended retention periods with the business and align the privacy notice, exports, Telegram copies and backup retention. Uploads remain disabled by default; any provider lifecycle rules must be configured deliberately when enabling storage.

Enable provider backups and perform a restore exercise. Test application rollback against forward-compatible schema changes; do not make database rollback part of a routine site rollback. Preserve the business records needed to recover notifications.

Before public release: verify actual submission → database → intended Telegram chat; deliberately simulate a Telegram failure and confirm the saved enquiry remains available for manual follow-up; verify rejection of expired Turnstile tokens, genuine limit boundaries and foreign origins; confirm preview isolation; inspect analytics payloads; check the custom domain/canonical/robots output; and complete file inspection/private download tests if uploads are enabled. Finish a keyboard/zoom review and production mobile performance measurement. Lab scores and field Core Web Vitals have not been claimed by this implementation.

Business review remains necessary for current supplier models/brochures, service delivery route, image rights, authentic customer projects and the published privacy/terms text. This implementation makes no claim of legal certification or medical-production capability.
