import { neon } from '@neondatabase/serverless';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
if (!process.env.DATABASE_URL)
  throw new Error('Set DATABASE_URL in .env.local or the deployment environment.');
const sql = neon(process.env.DATABASE_URL);
await sql.query(
  'CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())',
);
for (const file of (await readdir('db')).filter((f) => f.endsWith('.sql')).sort()) {
  const content = await readFile(`db/${file}`, 'utf8');
  const checksum = createHash('sha256').update(content).digest('hex');
  const previous = await sql.query('SELECT checksum FROM schema_migrations WHERE name=$1', [file]);
  if (previous.length) {
    if (previous[0].checksum !== checksum)
      throw new Error(`Migration changed after applying: ${file}`);
    console.log(`Already applied: ${file}`);
    continue;
  }
  // Neon HTTP transactions are atomic. Split this schema's plain DDL statements.
  const statements = content
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  await sql.transaction([
    ...statements.map((statement) => sql.query(statement)),
    sql.query('INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)', [file, checksum]),
  ]);
  console.log(`Applied: ${file}`);
}
