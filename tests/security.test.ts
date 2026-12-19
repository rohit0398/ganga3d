import { afterEach, describe, it, expect, vi } from 'vitest';
import { assertOrigin, readJson, HttpError } from '@/server/http';
import {
  verifyChallenge,
  workerAuthorized,
  newUploadSession,
  uploadSession,
  rateLimit,
} from '@/server/protection';
import { localMode, assertLeadConfig } from '@/server/env';
import { looksLikeFormat } from '@/server/uploads';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe('request boundaries', () => {
  it('rejects foreign or absent origins', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://ganga.example');
    expect(() =>
      assertOrigin(
        new Request('https://ganga.example/api/leads', {
          headers: { origin: 'https://other.example', 'content-type': 'application/json' },
        }),
      ),
    ).toThrow(HttpError);
    expect(() => assertOrigin(new Request('https://ganga.example/api/leads'))).toThrow(HttpError);
  });
  it('limits streamed payloads even without a content-length header', async () => {
    const body = 'x'.repeat(40000);
    await expect(
      readJson(new Request('https://example.com', { method: 'POST', body })),
    ).rejects.toMatchObject({ status: 413 });
  });
  it('does not permit local bypass on Vercel or in production builds', () => {
    vi.stubEnv('LEADS_MODE', 'local');
    vi.stubEnv('NODE_ENV', 'production');
    expect(localMode()).toBe(false);
    expect(assertLeadConfig).toThrow();
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('VERCEL', '1');
    expect(localMode()).toBe(false);
  });
  it('requires an exact worker secret', () => {
    vi.stubEnv('CRON_SECRET', 'a'.repeat(32));
    expect(
      workerAuthorized(new Request('https://x', { headers: { authorization: 'Bearer invalid' } })),
    ).toBe(false);
    expect(
      workerAuthorized(
        new Request('https://x', { headers: { authorization: `Bearer ${'a'.repeat(32)}` } }),
      ),
    ).toBe(true);
  });
  it('validates Turnstile success, hostname and action', async () => {
    vi.stubEnv('LEADS_MODE', 'production');
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-key');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://ganga.example');
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ success: true, hostname: 'attacker.example', action: 'lead' }),
        ),
    );
    await expect(verifyChallenge('token')).rejects.toMatchObject({ status: 422 });
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ success: true, hostname: 'ganga.example', action: 'lead' }),
        ),
    );
    await expect(verifyChallenge('token')).resolves.toBeUndefined();
  });
  it('fails closed when rate-limit storage is unavailable', async () => {
    vi.stubEnv('LEADS_MODE', 'production');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')));
    await expect(rateLimit('test', 5, 60000)).rejects.toThrow();
  });
  it('enforces a distributed-limit rejection and exposes retry timing', async () => {
    vi.stubEnv('LEADS_MODE', 'production');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([{ result: [0, 30] }])));
    await expect(rateLimit('test', 5, 60000)).rejects.toMatchObject({
      status: 429,
      headers: { 'Retry-After': '30' },
    });
  });
  it('binds upload sessions to a signed, unexpired cookie', () => {
    vi.stubEnv('LEADS_MODE', 'production');
    vi.stubEnv('LEAD_HMAC_SECRET', 's'.repeat(32));
    const session = newUploadSession();
    const cookie = session.cookie.split(';')[0];
    expect(uploadSession(new Request('https://x', { headers: { cookie } }))).toBe(session.hash);
    expect(
      uploadSession(new Request('https://x', { headers: { cookie: cookie + 'tamper' } })),
    ).toBe(null);
  });
});
describe('upload format checks', () => {
  it('rejects renamed executable content', () => {
    expect(looksLikeFormat(Buffer.from('MZ executable'), 'pdf')).toBe(false);
    expect(looksLikeFormat(Buffer.from('MZ executable'), 'stl')).toBe(false);
  });
  it('recognizes supported file headers before the independent scanner check', () => {
    expect(looksLikeFormat(Buffer.from('%PDF-1.7 test'), 'pdf')).toBe(true);
    expect(looksLikeFormat(Buffer.from('ISO-10303-21;'), 'step')).toBe(true);
    const stl = Buffer.alloc(134);
    stl.writeUInt32LE(1, 80);
    expect(looksLikeFormat(stl, 'stl')).toBe(true);
  });
});
