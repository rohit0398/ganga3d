import { z } from 'zod';
import { assertLeadConfig, uploadsEnabled } from '@/server/env';
import { assertOrigin, readJson, json, apiError, HttpError } from '@/server/http';
import { uploadSession, protectIP } from '@/server/protection';
import { finalizeUpload } from '@/server/uploads';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    assertLeadConfig();
    if (!uploadsEnabled()) throw new HttpError(503, 'Uploads are unavailable.');
    await protectIP(request, 'finalize');
    const session = uploadSession(request);
    if (!session) throw new HttpError(403, 'The upload session expired. Please upload again.');
    const parsed = z
      .object({ id: z.uuid() })
      .strict()
      .safeParse(await readJson(request, 1024));
    if (!parsed.success) throw new HttpError(422, 'Invalid upload.');
    return json(await finalizeUpload(session, parsed.data.id));
  } catch (error) {
    return apiError(error);
  }
}
