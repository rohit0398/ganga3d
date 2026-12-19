import { z } from 'zod';
import { assertLeadConfig, uploadsEnabled, assertUploadConfig } from '@/server/env';
import { assertOrigin, readJson, json, apiError, HttpError } from '@/server/http';
import { uploadSession, newUploadSession, protectIP, verifyChallenge } from '@/server/protection';
import { prepareUpload } from '@/server/uploads';
const schema = z
  .object({
    name: z.string().min(1).max(150),
    size: z.number().int().positive().max(26214400),
    turnstileToken: z.string().min(1).max(2048),
  })
  .strict();
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    assertLeadConfig();
    if (!uploadsEnabled())
      throw new HttpError(
        503,
        'Please submit your enquiry without attachments. We can arrange files during follow-up.',
      );
    assertUploadConfig();
    await protectIP(request, 'upload');
    const parsed = schema.safeParse(await readJson(request, 4096));
    if (!parsed.success) throw new HttpError(422, 'Check the file name, size and security check.');
    await verifyChallenge(parsed.data.turnstileToken, 'lead');
    const prior = uploadSession(request);
    const session = prior ? { hash: prior, cookie: '' } : newUploadSession();
    const result = await prepareUpload(session.hash, parsed.data.name, parsed.data.size);
    return json(result, 201, session.cookie ? { 'Set-Cookie': session.cookie } : {});
  } catch (error) {
    return apiError(error);
  }
}
