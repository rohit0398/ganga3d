import 'server-only';
import { neon } from '@neondatabase/serverless';
import type { Database, Row } from './repository';
import { LeadRepository } from './repository';
import { required } from './env';
export function database(): Database {
  const sql = neon(required('DATABASE_URL'));
  return {
    async query<T extends Row>(text: string, params: unknown[] = []) {
      return (await sql.query(text, params)) as T[];
    },
  };
}
export function repository() {
  return new LeadRepository(database());
}
