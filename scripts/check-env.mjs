const required = [
  'NEXT_PUBLIC_SITE_URL',
  'DATABASE_URL',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'LEAD_HMAC_SECRET',
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
  'TELEGRAM_BOT_TOKEN',
  'TELEGRAM_CHAT_ID',
];
const errors = [];
for (const key of required) if (!process.env[key]) errors.push(`Missing ${key}`);
if (process.env.LEADS_MODE === 'local') errors.push('Local mode must be disabled for deployment');
for (const key of ['LEAD_HMAC_SECRET'])
  if ((process.env[key] || '').length < 32)
    errors.push(`${key} must have at least 32 random characters`);
if (process.env.OPS_SECRET && process.env.OPS_SECRET.length < 32)
  errors.push('OPS_SECRET must have at least 32 random characters when enabled');
try {
  if (new URL(process.env.NEXT_PUBLIC_SITE_URL).protocol !== 'https:')
    errors.push('Production site URL must use HTTPS');
} catch {
  errors.push('Set a valid production site URL');
}
if (process.env.TELEGRAM_ENABLED !== 'true')
  errors.push('Enable Telegram delivery after checking the intended chat');
if (process.env.VERCEL_ENV === 'preview' && process.env.PREVIEW_INTEGRATIONS_CONFIRMED !== 'true')
  errors.push('Confirm isolated Preview integrations');
if (process.env.UPLOADS_ENABLED === 'true')
  for (const key of [
    'UPLOAD_BUCKET',
    'UPLOAD_REGION',
    'UPLOAD_ACCESS_KEY_ID',
    'UPLOAD_SECRET_ACCESS_KEY',
    'UPLOAD_SCAN_URL',
    'UPLOAD_SCAN_SECRET',
  ])
    if (!process.env[key]) errors.push(`Missing ${key}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'Production configuration checks passed. Integration smoke tests are still required.',
  );
