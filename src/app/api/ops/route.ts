import { opsAuthorized } from '@/server/protection';
import { database } from '@/server/database';
import { json, apiError } from '@/server/http';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!opsAuthorized(request)) return json({ error: 'Unauthorized' }, 401);
  try {
    const db = database();
    const backlog = await db.query(
      `SELECT state,count(*)::int AS count,min(next_attempt_at) AS oldest_due FROM notification_jobs GROUP BY state`,
    );
    return json({ backlog });
  } catch (error) {
    return apiError(error);
  }
}
