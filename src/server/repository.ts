import { randomUUID } from 'node:crypto';
import type { LeadPayload } from '@/features/leads/schema';
export type Row = Record<string, unknown>;
export interface Database {
  query<T extends Row>(sql: string, params?: unknown[]): Promise<T[]>;
}
export type SavedLead = {
  id: string;
  receipt: string;
  payload_hash: string;
  payload: LeadPayload;
  created_at: string;
  status: string;
} & Row;
export class LeadRepository {
  constructor(public db: Database) {}
  async find(key: string): Promise<SavedLead | undefined> {
    const rows = await this.db.query<SavedLead>('SELECT * FROM leads WHERE idempotency_key=$1', [
      key,
    ]);
    return rows[0];
  }
  async save(key: string, hash: string, payload: LeadPayload, session: string | null) {
    const id = randomUUID(),
      receipt = randomUUID();
    const rows = await this.db.query<SavedLead>(
      `
      WITH available AS MATERIALIZED (
        SELECT id FROM uploads WHERE id=ANY($7::uuid[]) AND session_hash=$8 AND state='ready' AND lead_id IS NULL FOR UPDATE
      ), inserted AS (
        INSERT INTO leads(id,idempotency_key,payload_hash,receipt,payload)
        SELECT $1,$2,$3,$4,$5::jsonb WHERE cardinality($7::uuid[])=(SELECT count(*) FROM available)
        ON CONFLICT(idempotency_key) DO NOTHING RETURNING *
      ), attached AS (
        UPDATE uploads SET lead_id=(SELECT id FROM inserted) WHERE id IN (SELECT id FROM available) AND EXISTS(SELECT 1 FROM inserted) RETURNING id
      ), job AS (
        INSERT INTO notification_jobs(id,lead_id) SELECT $6,id FROM inserted RETURNING id
      ) SELECT * FROM inserted`,
      [
        id,
        key,
        hash,
        receipt,
        JSON.stringify(payload),
        randomUUID(),
        payload.attachments,
        session || '',
      ],
    );
    if (rows[0]) return { lead: rows[0], created: true };
    const existing = await this.find(key);
    if (existing) return { lead: existing, created: false };
    throw new Error('Attachment ownership or availability changed');
  }
  async claim(limit = 8, leadId?: string) {
    const token = randomUUID();
    return this.db.query<
      Row & { id: string; lead_id: string; lease_token: string; attempts: number }
    >(
      `
      UPDATE notification_jobs SET locked_until=now()+interval '60 seconds',lease_token=$1,attempts=attempts+1
      WHERE id IN (SELECT id FROM notification_jobs WHERE state='pending' AND next_attempt_at<=now()
      AND (locked_until IS NULL OR locked_until<now()) AND ($3::uuid IS NULL OR lead_id=$3::uuid)
      ORDER BY next_attempt_at FOR UPDATE SKIP LOCKED LIMIT $2) RETURNING *`,
      [token, limit, leadId || null],
    );
  }
  async getLead(id: string) {
    return (await this.db.query<SavedLead>('SELECT * FROM leads WHERE id=$1', [id]))[0];
  }
  async sent(id: string, lease: string, messageId: string) {
    await this.db.query(
      `UPDATE notification_jobs SET state='sent',message_id=$3,sent_at=now(),locked_until=NULL,lease_token=NULL,last_error=NULL WHERE id=$1 AND lease_token=$2`,
      [id, lease, messageId],
    );
  }
  async retry(id: string, lease: string, attempts: number, error: string, seconds: number) {
    await this.db.query(
      `UPDATE notification_jobs SET state=$3,next_attempt_at=now()+($4*interval '1 second'),last_error=$5,locked_until=NULL,lease_token=NULL WHERE id=$1 AND lease_token=$2`,
      [id, lease, attempts >= 6 ? 'failed' : 'pending', seconds, error],
    );
  }
}
