import { workerAuthorized } from '@/server/protection';
import { database } from '@/server/database';
import { json, apiError } from '@/server/http';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!workerAuthorized(request)) return json({ error: 'Unauthorized' }, 401);
  try {
    const db = database();
    const backlog = await db.query(
      `SELECT state,count(*)::int AS count,min(next_attempt_at) AS oldest_due FROM notification_jobs GROUP BY state`,
    );
    const workers = await db.query('SELECT * FROM worker_runs');
    const heartbeat = workers.find((w) => w.name === 'notifications');
    const stale =
      !heartbeat || Date.now() - new Date(String(heartbeat.last_success_at)).getTime() > 180000;
    const delayed = backlog.some(
      (b) =>
        b.state === 'failed' ||
        (b.state === 'pending' && Date.now() - new Date(String(b.oldest_due)).getTime() > 300000),
    );
    return json({ ok: !stale && !delayed, backlog, workers }, stale || delayed ? 503 : 200);
  } catch (error) {
    return apiError(error);
  }
}
