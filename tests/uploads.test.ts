import { beforeAll, afterAll, beforeEach, afterEach, it, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import type { Database, Row } from '@/server/repository';
const mocks = vi.hoisted(() => ({ send: vi.fn(), db: null as Database | null }));
vi.mock('@/server/database', () => ({ database: () => mocks.db }));
vi.mock('@aws-sdk/client-s3', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@aws-sdk/client-s3')>();
  return {
    ...actual,
    S3Client: class {
      send = mocks.send;
    },
  };
});
import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { finalizeUpload } from '@/server/uploads';
let pg: PGlite;
let id: string;
const bytes = Buffer.from('%PDF-1.7\nA synthetic test document.');
beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(await readFile('db/001_initial.sql', 'utf8'));
  mocks.db = {
    async query<T extends Row>(sql: string, params: unknown[] = []) {
      return (await pg.query<T>(sql, params)).rows;
    },
  };
});
afterAll(async () => {
  await pg.close();
});
beforeEach(async () => {
  await pg.exec('TRUNCATE uploads,notification_jobs,leads CASCADE');
  id = randomUUID();
  await pg.query(
    `INSERT INTO uploads(id,session_hash,object_key,original_name,size,extension) VALUES($1,'owner','quarantine/test.pdf','test.pdf',$2,'pdf')`,
    [id, bytes.length],
  );
  for (const key of [
    'UPLOAD_BUCKET',
    'UPLOAD_REGION',
    'UPLOAD_ACCESS_KEY_ID',
    'UPLOAD_SECRET_ACCESS_KEY',
    'UPLOAD_SCAN_SECRET',
  ])
    vi.stubEnv(key, 'test-value');
  vi.stubEnv('UPLOAD_SCAN_URL', 'https://scanner.example/check');
  mocks.send.mockReset().mockImplementation(async (command) => {
    if (command instanceof HeadObjectCommand) return { ContentLength: bytes.length };
    if (command instanceof GetObjectCommand)
      return { Body: { transformToByteArray: async () => bytes } };
    return {};
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('publishes only the exact scanned bytes under a new browser-inaccessible object key', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ clean: true, format: 'pdf' })));
  await finalizeUpload('owner', id);
  const put = mocks.send.mock.calls
    .map((c) => c[0])
    .find((c) => c instanceof PutObjectCommand) as PutObjectCommand;
  expect(Buffer.from(put.input.Body as Uint8Array)).toEqual(bytes);
  expect(put.input.Key).toMatch(/^accepted\//);
  expect(put.input.Key).not.toBe('quarantine/test.pdf');
  const row = (await pg.query<{ state: string; object_key: string }>('SELECT * FROM uploads'))
    .rows[0];
  expect(row.state).toBe('ready');
  expect(row.object_key).toBe(put.input.Key);
});
it('rejects a scanner failure and never publishes the file', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ clean: false, format: 'pdf' })));
  await expect(finalizeUpload('owner', id)).rejects.toMatchObject({ status: 422 });
  expect(mocks.send.mock.calls.some((c) => c[0] instanceof PutObjectCommand)).toBe(false);
  expect(mocks.send.mock.calls.some((c) => c[0] instanceof DeleteObjectCommand)).toBe(true);
  expect((await pg.query<{ state: string }>('SELECT state FROM uploads')).rows[0].state).toBe(
    'rejected',
  );
});
it('rejects spoofed extensions even if a scanner returns clean', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ clean: true, format: 'exe' })));
  await expect(finalizeUpload('owner', id)).rejects.toMatchObject({ status: 422 });
});
it('rejects a foreign upload session before reading object storage', async () => {
  await expect(finalizeUpload('intruder', id)).rejects.toMatchObject({ status: 404 });
  expect(mocks.send).not.toHaveBeenCalled();
});
