import { workerAuthorized } from '@/server/protection';
import { database, repository } from '@/server/database';
import { deliverJobs } from '@/server/notifications';
import { json, apiError } from '@/server/http';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!workerAuthorized(request)) return json({ error: 'Unauthorized' }, 401);
  try {
    const result = await deliverJobs(repository());
    await database().query(
      `INSERT INTO worker_runs(name,last_success_at) VALUES('notifications',now()) ON CONFLICT(name) DO UPDATE SET last_success_at=now()`,
    );
    return json(result);
  } catch (e) {
    return apiError(e);
  }
}
