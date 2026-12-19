import 'server-only';
import { siteUrl } from '@/config/site';
import { localMode } from './env';
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public headers: Record<string, string> = {},
  ) {
    super(message);
  }
}
export function assertOrigin(request: Request) {
  const allowed = new URL(siteUrl()).origin;
  const origin = request.headers.get('origin');
  const aliases = localMode() ? ['http://127.0.0.1:3000', 'http://localhost:3000'] : [];
  if (origin !== allowed && !aliases.includes(origin || ''))
    throw new HttpError(403, 'This request could not be verified. Please reload the page.');
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    throw new HttpError(415, 'Please send a JSON request.');
}
export async function readJson(request: Request, limit = 32768): Promise<unknown> {
  const length = request.headers.get('content-length');
  if (length && Number(length) > limit)
    throw new HttpError(413, 'The enquiry is too large. Please shorten the message.');
  if (!request.body) throw new HttpError(400, 'The request is empty.');
  const reader = request.body.getReader();
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new HttpError(413, 'The enquiry is too large. Please shorten the message.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'The request could not be read. Please try again.');
  }
}
export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}
export function apiError(error: unknown) {
  if (error instanceof HttpError)
    return json({ error: error.message }, error.status, error.headers);
  console.error(
    JSON.stringify({
      event: 'api_dependency_failure',
      kind: error instanceof Error ? error.name : 'unknown',
    }),
  );
  return json(
    {
      error:
        'We could not receive your enquiry just now. Please try again, or call +91 78372 18919.',
    },
    503,
    { 'Retry-After': '30' },
  );
}
