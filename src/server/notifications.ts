import 'server-only';
import type { LeadRepository } from './repository';
import { telegramText } from './lead-service';
import { required } from './env';
export class DeliveryError extends Error {
  constructor(
    public kind: string,
    public retryAfter = 0,
  ) {
    super(kind);
  }
}
export async function sendTelegram(text: string) {
  if (process.env.TELEGRAM_ENABLED !== 'true') throw new DeliveryError('delivery_disabled', 300);
  const response = await fetch(
    `https://api.telegram.org/bot${required('TELEGRAM_BOT_TOKEN')}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: required('TELEGRAM_CHAT_ID'),
        text,
        protect_content: true,
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  const data = (await response.json()) as {
    ok: boolean;
    result?: { message_id: number };
    parameters?: { retry_after: number };
  };
  if (!response.ok || !data.ok || !data.result)
    throw new DeliveryError(
      response.status === 429 ? 'flood_control' : 'telegram_error',
      data.parameters?.retry_after || 0,
    );
  return String(data.result.message_id);
}
export async function deliverJobs(repo: LeadRepository, leadId?: string, send = sendTelegram) {
  const jobs = await repo.claim(leadId ? 1 : 8, leadId);
  let delivered = 0;
  let failed = 0;
  await Promise.all(
    jobs.map(async (job) => {
      try {
        const lead = await repo.getLead(job.lead_id);
        if (!lead) throw new DeliveryError('missing_lead');
        const messageId = await send(telegramText(lead.id, lead.payload));
        await repo.sent(job.id, job.lease_token, messageId);
        delivered++;
      } catch (error) {
        const kind = error instanceof DeliveryError ? error.kind : 'network_or_storage';
        const delay = Math.max(
          error instanceof DeliveryError ? error.retryAfter : 0,
          Math.min(3600, 30 * 2 ** (job.attempts - 1)),
        );
        await repo.retry(job.id, job.lease_token, job.attempts, kind, delay);
        failed++;
        if (job.attempts >= 6)
          console.error(
            JSON.stringify({ event: 'notification_terminal_failure', leadId: job.lead_id, kind }),
          );
      }
    }),
  );
  return { claimed: jobs.length, delivered, failed };
}
