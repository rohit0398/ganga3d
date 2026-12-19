import { after } from 'next/server';
import { leadSchema } from '@/features/leads/schema';
import { assertLeadConfig, localMode } from '@/server/env';
import { assertOrigin, readJson, json, apiError, HttpError } from '@/server/http';
import {
  protectIP,
  verifyChallenge,
  fingerprint,
  rateLimit,
  uploadSession,
} from '@/server/protection';
import { submitLead, SubmissionConflict } from '@/server/lead-service';
import { repository } from '@/server/database';
import { localRepository } from '@/server/local-store';
import { deliverJobs } from '@/server/notifications';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    assertLeadConfig();
    await protectIP(request);
    const parsed = leadSchema.safeParse(await readJson(request));
    if (!parsed.success)
      return json(
        {
          error: 'Please check the highlighted fields.',
          fields: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    if (localMode() && parsed.data.attachments.length)
      throw new HttpError(422, 'File uploads are unavailable locally.');
    const repo = localMode() ? localRepository() : repository();
    const result = await submitLead(parsed.data, uploadSession(request), {
      repository: repo,
      fingerprint,
      verify: verifyChallenge,
      limitContact: (hash) => rateLimit(`contact:${hash}`, 3, 3600000),
    });
    if (!localMode() && result.created)
      after(async () => {
        try {
          await deliverJobs(repository(), result.id);
        } catch {
          console.error(JSON.stringify({ event: 'notification_deferred' }));
        }
      });
    return json(
      { receipt: result.receipt, received: true, local: localMode() },
      result.created ? 201 : 200,
    );
  } catch (error) {
    if (error instanceof SubmissionConflict)
      return json({ error: error.message, conflict: true }, 409);
    return apiError(error);
  }
}
