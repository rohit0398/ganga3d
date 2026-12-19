import 'server-only';
export function localMode() {
  return (
    process.env.LEADS_MODE === 'local' &&
    process.env.NODE_ENV === 'development' &&
    !process.env.VERCEL
  );
}
export function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing configuration: ${name}`);
  return value;
}
export function assertLeadConfig() {
  if (localMode()) return;
  if (process.env.LEADS_MODE === 'local')
    throw new Error('Local mode is disabled outside local development');
  for (const key of [
    'DATABASE_URL',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'LEAD_HMAC_SECRET',
    'TURNSTILE_SECRET_KEY',
    'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
    'NEXT_PUBLIC_SITE_URL',
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
    'CRON_SECRET',
  ])
    required(key);
  if (required('LEAD_HMAC_SECRET').length < 32) throw new Error('Invalid HMAC configuration');
  if (process.env.VERCEL_ENV === 'preview' && process.env.PREVIEW_INTEGRATIONS_CONFIRMED !== 'true')
    throw new Error('Preview integrations have not been isolated');
  if (process.env.VERCEL_ENV === 'production' && process.env.TELEGRAM_ENABLED !== 'true')
    throw new Error('Production notification delivery is not configured');
}
export function uploadsEnabled() {
  return !localMode() && process.env.UPLOADS_ENABLED === 'true';
}
export function assertUploadConfig() {
  for (const key of [
    'UPLOAD_BUCKET',
    'UPLOAD_REGION',
    'UPLOAD_ACCESS_KEY_ID',
    'UPLOAD_SECRET_ACCESS_KEY',
    'UPLOAD_SCAN_URL',
    'UPLOAD_SCAN_SECRET',
  ])
    required(key);
}
