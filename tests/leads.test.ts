import { beforeAll, afterAll, beforeEach, describe, it, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { randomUUID, createHmac } from 'node:crypto';
import { leadSchema, normalizeLead, type LeadInput } from '@/features/leads/schema';
import { LeadRepository, type Database, type Row } from '@/server/repository';
import { submitLead, SubmissionConflict, telegramText } from '@/server/lead-service';
import { deliverJobs, DeliveryError } from '@/server/notifications';

let pg: PGlite;
let repo: LeadRepository;
const fingerprint = (value: string) =>
  createHmac('sha256', 'test-secret').update(value).digest('hex');
const input = (patch: Record<string, unknown> = {}): LeadInput =>
  leadSchema.parse({
    submissionId: randomUUID(),
    type: 'printing',
    name: 'Test Customer',
    email: 'test@example.com',
    message: 'Please quote a printed fixture for an assembly fit check.',
    consent: true,
    ...patch,
  });
beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(await readFile('db/001_initial.sql', 'utf8'));
  const db: Database = {
    async query<T extends Row>(text: string, params: unknown[] = []) {
      return (await pg.query<T>(text, params)).rows;
    },
  };
  repo = new LeadRepository(db);
});
afterAll(async () => {
  await pg.close();
});
beforeEach(async () => {
  await pg.exec('TRUNCATE uploads,notification_jobs,leads CASCADE');
});
function deps() {
  return {
    repository: repo,
    fingerprint,
    verify: vi.fn().mockResolvedValue(undefined),
    limitContact: vi.fn().mockResolvedValue(undefined),
  };
}

describe('lead validation', () => {
  it('accepts a phone-only enquiry and normalizes an Indian number', () => {
    const payload = normalizeLead(input({ email: '', phone: '+91 7837218919' }));
    expect(payload.phone).toBe('+917837218919');
  });
  it('requires a contact method', () => {
    expect(() => input({ email: '', phone: '' })).toThrow();
  });
  it('rejects unknown products and unexpected fields', () => {
    expect(() => input({ product: 'invented' })).toThrow();
    expect(() => input({ chat_id: 'attacker' })).toThrow();
  });
  it('rejects duplicate attachments and unacknowledged privacy notice', () => {
    const id = randomUUID();
    expect(() => input({ attachments: [id, id] })).toThrow();
    expect(() => input({ consent: false })).toThrow();
  });
  it('never puts transient challenge values into the saved payload', () => {
    const payload = normalizeLead(input({ turnstileToken: 'secret-token' }));
    expect(payload).not.toHaveProperty('turnstileToken');
    expect(payload).not.toHaveProperty('submissionId');
  });
});
describe('transactional storage and idempotency', () => {
  it('creates a lead and pending notification in one database write', async () => {
    const result = await submitLead(input(), null, deps());
    expect(result.created).toBe(true);
    expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(1);
    expect((await pg.query('SELECT * FROM notification_jobs')).rows).toHaveLength(1);
  });
  it('returns the same receipt on retry without reusing the Turnstile token', async () => {
    const data = input();
    const d = deps();
    const first = await submitLead(data, null, d);
    const retry = await submitLead({ ...data, turnstileToken: 'fresh' }, null, d);
    expect(retry.receipt).toBe(first.receipt);
    expect(retry.created).toBe(false);
    expect(d.verify).toHaveBeenCalledTimes(1);
    expect((await pg.query('SELECT * FROM notification_jobs')).rows).toHaveLength(1);
  });
  it('rejects changed content under an existing submission key', async () => {
    const data = input();
    await submitLead(data, null, deps());
    await expect(
      submitLead({ ...data, message: 'A completely changed and different enquiry.' }, null, deps()),
    ).rejects.toBeInstanceOf(SubmissionConflict);
  });
  it('prevents concurrent requests from creating duplicate leads or jobs', async () => {
    const data = input();
    const results = await Promise.all([
      submitLead(data, null, deps()),
      submitLead(data, null, deps()),
    ]);
    expect(results[0].receipt).toBe(results[1].receipt);
    expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(1);
    expect((await pg.query('SELECT * FROM notification_jobs')).rows).toHaveLength(1);
  });
  it('does not save anything after failed spam verification', async () => {
    const d = deps();
    d.verify.mockRejectedValue(new Error('invalid challenge'));
    await expect(submitLead(input(), null, d)).rejects.toThrow();
    expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(0);
  });
  it('rolls back the lead when creation of its notification job fails', async () => {
    await pg.exec(
      `CREATE FUNCTION test_reject_job() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test outage'; END; $$; CREATE TRIGGER test_job_failure BEFORE INSERT ON notification_jobs FOR EACH ROW EXECUTE FUNCTION test_reject_job();`,
    );
    try {
      await expect(submitLead(input(), null, deps())).rejects.toThrow();
      expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(0);
    } finally {
      await pg.exec(
        'DROP TRIGGER test_job_failure ON notification_jobs; DROP FUNCTION test_reject_job();',
      );
    }
  });
  it('binds only ready uploads owned by the same session, once', async () => {
    const id = randomUUID();
    await pg.query(
      `INSERT INTO uploads(id,session_hash,object_key,original_name,size,extension,state) VALUES($1,'owner','accepted/test','test.stl',100,'stl','ready')`,
      [id],
    );
    const data = input({ attachments: [id] });
    await expect(submitLead(data, 'intruder', deps())).rejects.toThrow();
    expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(0);
    await submitLead(data, 'owner', deps());
    await expect(submitLead(input({ attachments: [id] }), 'owner', deps())).rejects.toThrow();
  });
  it('does not accept uploads still in quarantine', async () => {
    const id = randomUUID();
    await pg.query(
      `INSERT INTO uploads(id,session_hash,object_key,original_name,size,extension) VALUES($1,'owner','quarantine/test','test.stl',100,'stl')`,
      [id],
    );
    await expect(submitLead(input({ attachments: [id] }), 'owner', deps())).rejects.toThrow();
  });
});
describe('notification reliability', () => {
  it('preserves a received lead and reschedules a failed alert', async () => {
    await submitLead(input(), null, deps());
    const result = await deliverJobs(repo, undefined, async () => {
      throw new DeliveryError('flood_control', 120);
    });
    expect(result.failed).toBe(1);
    const job = (
      await pg.query<{ state: string; attempts: number; last_error: string }>(
        `SELECT * FROM notification_jobs`,
      )
    ).rows[0];
    expect(job.state).toBe('pending');
    expect(job.attempts).toBe(1);
    expect(job.last_error).toBe('flood_control');
    expect((await pg.query('SELECT * FROM leads')).rows).toHaveLength(1);
    expect((await repo.claim()).length).toBe(0);
  });
  it('recovers a due job and prevents overlapping claims', async () => {
    await submitLead(input(), null, deps());
    const first = await repo.claim();
    expect(first).toHaveLength(1);
    expect(await repo.claim()).toHaveLength(0);
    await pg.exec(`UPDATE notification_jobs SET locked_until=now()-interval '1 minute'`);
    const send = vi.fn().mockResolvedValue('42');
    const result = await deliverJobs(repo, undefined, send);
    expect(result.delivered).toBe(1);
    expect(send).toHaveBeenCalledTimes(1);
    expect(await repo.claim()).toHaveLength(0);
  });
  it('ignores a stale worker acknowledgement after a new lease', async () => {
    await submitLead(input(), null, deps());
    const first = (await repo.claim())[0];
    await pg.exec(`UPDATE notification_jobs SET locked_until=now()-interval '1 minute'`);
    const second = (await repo.claim())[0];
    await repo.sent(first.id, first.lease_token, 'stale');
    expect(
      (await pg.query<{ state: string }>('SELECT state FROM notification_jobs')).rows[0].state,
    ).toBe('pending');
    await repo.sent(second.id, second.lease_token, 'fresh');
    expect(
      (await pg.query<{ message_id: string }>('SELECT message_id FROM notification_jobs')).rows[0]
        .message_id,
    ).toBe('fresh');
  });
  it('marks exhausted jobs for manual recovery', async () => {
    await submitLead(input(), null, deps());
    await pg.exec('UPDATE notification_jobs SET attempts=5');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await deliverJobs(repo, undefined, async () => {
        throw new Error('network');
      });
      expect(
        (await pg.query<{ state: string }>('SELECT state FROM notification_jobs')).rows[0].state,
      ).toBe('failed');
    } finally {
      log.mockRestore();
    }
  });
  it('limits Telegram summaries and excludes project file data', () => {
    const text = telegramText(
      randomUUID(),
      normalizeLead(input({ message: 'a'.repeat(3000), attachments: [randomUUID()] })),
    );
    expect(text.length).toBeLessThan(4096);
    expect(text).not.toContain('turnstile');
    expect(text).toContain('Attachments: 1 (private)');
  });
});
