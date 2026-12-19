import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { workerAuthorized } from '@/server/protection';
import { database } from '@/server/database';
import { storage, type UploadRow } from '@/server/uploads';
import { required, uploadsEnabled } from '@/server/env';
import { json, apiError } from '@/server/http';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!workerAuthorized(request)) return json({ error: 'Unauthorized' }, 401);
  try {
    const db = database();
    let deleted = 0;
    if (uploadsEnabled()) {
      // Claim before deleting, so an expired unattached upload cannot race a submission.
      const files = await db.query<UploadRow>(
        `UPDATE uploads SET state='rejected' WHERE id IN (SELECT u.id FROM uploads u LEFT JOIN leads l ON l.id=u.lead_id WHERE (u.lead_id IS NULL AND u.created_at<now()-interval '24 hours') OR (l.status='closed' AND l.closed_at<now()-interval '30 days') LIMIT 50 FOR UPDATE OF u SKIP LOCKED) RETURNING *`,
      );
      const client = storage();
      for (const file of files) {
        await client.send(
          new DeleteObjectCommand({ Bucket: required('UPLOAD_BUCKET'), Key: file.object_key }),
        );
        await db.query('DELETE FROM uploads WHERE id=$1', [file.id]);
        deleted++;
      }
    }
    await db.query(
      `DELETE FROM leads WHERE (status='new' AND created_at<now()-interval '180 days') OR (status='closed' AND closed_at<now()-interval '180 days')`,
    );
    await db.query(
      `INSERT INTO worker_runs(name,last_success_at) VALUES('cleanup',now()) ON CONFLICT(name) DO UPDATE SET last_success_at=now()`,
    );
    return json({ deleted });
  } catch (error) {
    return apiError(error);
  }
}
