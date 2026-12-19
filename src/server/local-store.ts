import 'server-only';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { localMode } from './env';
import type { LeadPayload } from '@/features/leads/schema';
import type { SavedLead } from './repository';
let queue: Promise<unknown> = Promise.resolve();
export function localRepository() {
  if (!localMode()) throw new Error('Local store unavailable');
  const file = path.join(process.cwd(), '.cache', 'local-leads.json');
  async function read(): Promise<(SavedLead & { key: string })[]> {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
  }
  return {
    async find(key: string) {
      await queue;
      return (await read()).find((row) => row.key === key);
    },
    async save(key: string, hash: string, payload: LeadPayload) {
      const task = queue.then(async () => {
        const rows = await read();
        const existing = rows.find((row) => row.key === key);
        if (existing) return { lead: existing, created: false };
        const lead = {
          id: randomUUID(),
          receipt: randomUUID(),
          payload_hash: hash,
          payload,
          created_at: new Date().toISOString(),
          status: 'new',
          key,
        };
        rows.push(lead);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file + '.tmp', JSON.stringify(rows, null, 2), { mode: 0o600 });
        await rename(file + '.tmp', file);
        return { lead, created: true };
      });
      queue = task.catch(() => {});
      return task;
    },
  };
}
