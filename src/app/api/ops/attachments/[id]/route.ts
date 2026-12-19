import { GetObjectCommand } from '@aws-sdk/client-s3';
import { z } from 'zod';
import { workerAuthorized } from '@/server/protection';
import { database } from '@/server/database';
import { storage, type UploadRow } from '@/server/uploads';
import { required } from '@/server/env';
import { json, apiError, HttpError } from '@/server/http';
export const runtime = 'nodejs';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!workerAuthorized(request)) return json({ error: 'Unauthorized' }, 401);
  try {
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Not found');
    const row = (
      await database().query<UploadRow>(
        `SELECT * FROM uploads WHERE id=$1 AND state='ready' AND lead_id IS NOT NULL`,
        [id],
      )
    )[0];
    if (!row) throw new HttpError(404, 'Not found');
    const object = await storage().send(
      new GetObjectCommand({ Bucket: required('UPLOAD_BUCKET'), Key: row.object_key }),
    );
    if (!object.Body) throw new HttpError(404, 'Not found');
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(row.original_name)}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
