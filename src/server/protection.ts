import 'server-only';
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { Redis } from '@upstash/redis';
import { required, localMode } from './env';
import { HttpError } from './http';
import { siteUrl } from '@/config/site';

export function fingerprint(value: string) {
  return createHmac(
    'sha256',
    localMode() ? 'local-development-key-not-for-production' : required('LEAD_HMAC_SECRET'),
  )
    .update(value)
    .digest('hex');
}
export function clientIP(request: Request) {
  if (localMode()) return '127.0.0.1';
  // Vercel overwrites this header at its edge; never accept arbitrary forwarded-for.
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()
    : null;
  if (!ip)
    throw new HttpError(
      503,
      'The request could not be verified. Please contact the team directly.',
    );
  return ip;
}
const script = `local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local maximum = tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now-window)
local count = redis.call('ZCARD', KEYS[1])
if count >= maximum then
  local earliest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
  return {0, math.ceil((tonumber(earliest[2])+window-now)/1000)}
end
redis.call('ZADD', KEYS[1], now, ARGV[4])
redis.call('PEXPIRE', KEYS[1], window)
return {1, 0}`;
export async function rateLimit(identifier: string, maximum: number, windowMs: number) {
  if (localMode()) return;
  const redis = new Redis({
    url: required('UPSTASH_REDIS_REST_URL'),
    token: required('UPSTASH_REDIS_REST_TOKEN'),
    retry: { retries: 0 },
    signal: () => AbortSignal.timeout(3000),
  });
  const result = await redis.eval<unknown[], [number, number]>(
    script,
    [`ganga:${process.env.VERCEL_ENV || 'unknown'}:${identifier}`],
    [Date.now(), windowMs, maximum, randomUUID()],
  );
  if (!result || result.length !== 2) throw new Error('Rate limit unavailable');
  if (Number(result[0]) !== 1)
    throw new HttpError(429, 'Too many requests. Please wait before trying again.', {
      'Retry-After': String(Math.max(1, Number(result[1]))),
    });
}
export async function protectIP(request: Request, kind = 'lead') {
  const hash = fingerprint(clientIP(request));
  await rateLimit(`${kind}:ip:${hash}`, kind === 'lead' ? 5 : 12, 600000);
  await rateLimit(`${kind}:day:${hash}`, kind === 'lead' ? 20 : 40, 86400000);
}
export async function verifyChallenge(token: string, action = 'lead') {
  if (localMode()) return;
  if (!token) throw new HttpError(422, 'Please complete the security check.');
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: required('TURNSTILE_SECRET_KEY'), response: token }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error('Challenge verification unavailable');
  const data = (await response.json()) as { success: boolean; hostname: string; action: string };
  if (!data.success || data.hostname !== new URL(siteUrl()).hostname || data.action !== action)
    throw new HttpError(
      422,
      'The security check expired or could not be verified. Please try again.',
    );
}
export function workerAuthorized(request: Request) {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;
  const supplied = Buffer.from(request.headers.get('authorization') || '');
  const target = Buffer.from(`Bearer ${expected}`);
  return supplied.length === target.length && timingSafeEqual(supplied, target);
}
export function uploadSession(request: Request) {
  const token = request.headers
    .get('cookie')
    ?.split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith('ganga_upload='))
    ?.slice(13);
  if (!token) return null;
  const [id, expiry, sig] = token.split('.');
  if (
    !id ||
    !expiry ||
    !sig ||
    !/^[a-f0-9-]{36}$/.test(id) ||
    !/^[a-f0-9]{64}$/.test(sig) ||
    !/^\d{13}$/.test(expiry) ||
    Number(expiry) < Date.now()
  )
    return null;
  const expected = fingerprint(`${id}.${expiry}`);
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return fingerprint(id);
}
export function newUploadSession() {
  const id = randomUUID();
  const expiry = Date.now() + 3600000;
  const value = `${id}.${expiry}.${fingerprint(`${id}.${expiry}`)}`;
  return {
    hash: fingerprint(id),
    cookie: `ganga_upload=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`,
  };
}
