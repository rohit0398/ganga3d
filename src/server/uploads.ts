import 'server-only';
import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { randomUUID } from 'node:crypto';
import { required, assertUploadConfig } from './env';
import { database } from './database';
import { HttpError } from './http';
export const MAX_FILE = 25 * 1024 * 1024;
export type UploadRow = {
  id: string;
  session_hash: string;
  object_key: string;
  original_name: string;
  size: number;
  extension: string;
  state: string;
  lead_id: string | null;
} & Record<string, unknown>;
export function storage() {
  assertUploadConfig();
  return new S3Client({
    region: required('UPLOAD_REGION'),
    credentials: {
      accessKeyId: required('UPLOAD_ACCESS_KEY_ID'),
      secretAccessKey: required('UPLOAD_SECRET_ACCESS_KEY'),
    },
    requestHandler: { requestTimeout: 5000 },
  });
}
export async function prepareUpload(session: string, name: string, size: number) {
  const extension = name.split('.').pop()?.toLowerCase() || '';
  if (!['stl', 'step', 'stp', '3mf', 'pdf'].includes(extension) || size < 1 || size > MAX_FILE)
    throw new HttpError(422, 'Choose an STL, STEP, 3MF or PDF file up to 25 MB.');
  const id = randomUUID();
  const key = `quarantine/${id}.${extension}`;
  const safeName = name.replace(/[\x00-\x1f\x7f/\\]/g, '_').slice(0, 150);
  const client = storage();
  const post = await createPresignedPost(client, {
    Bucket: required('UPLOAD_BUCKET'),
    Key: key,
    Expires: 120,
    Fields: { 'Content-Type': 'application/octet-stream' },
    Conditions: [
      ['content-length-range', 1, Math.min(MAX_FILE, size)],
      ['eq', '$Content-Type', 'application/octet-stream'],
    ],
  });
  await database().query(
    `INSERT INTO uploads(id,session_hash,object_key,original_name,size,extension) VALUES($1,$2,$3,$4,$5,$6)`,
    [id, session, key, safeName, size, extension],
  );
  return { id, ...post };
}
export function looksLikeFormat(bytes: Uint8Array, extension: string) {
  const buffer = Buffer.from(bytes);
  const text = buffer.subarray(0, 256).toString('utf8').trimStart();
  if (extension === 'pdf') return text.startsWith('%PDF-');
  if (extension === 'step' || extension === 'stp') return text.startsWith('ISO-10303-21;');
  if (extension === '3mf')
    return (
      buffer.length > 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 3 &&
      buffer[3] === 4
    );
  if (extension === 'stl')
    return (
      (buffer.length >= 84 && 84 + 50 * buffer.readUInt32LE(80) === buffer.length) ||
      (text.startsWith('solid') && buffer.toString('utf8').includes('facet normal'))
    );
  return false;
}
export async function finalizeUpload(session: string, id: string) {
  const db = database();
  const existing = (
    await db.query<UploadRow>(`SELECT * FROM uploads WHERE id=$1 AND session_hash=$2`, [
      id,
      session,
    ])
  )[0];
  if (!existing) throw new HttpError(404, 'This upload was not found.');
  if (existing.state === 'ready') return { id, name: existing.original_name };
  const row = (
    await db.query<UploadRow>(
      `UPDATE uploads SET state='scanning' WHERE id=$1 AND session_hash=$2 AND state='issued' AND created_at>now()-interval '1 hour' RETURNING *`,
      [id, session],
    )
  )[0];
  if (!row)
    throw new HttpError(
      409,
      'This file is expired or is already being checked. Please upload it again.',
    );
  const client = storage();
  const Bucket = required('UPLOAD_BUCKET');
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket, Key: row.object_key }));
    if (head.ContentLength !== row.size || head.ContentLength > MAX_FILE)
      throw new Error('Size mismatch');
    const object = await client.send(new GetObjectCommand({ Bucket, Key: row.object_key }));
    if (!object.Body) throw new Error('Missing upload body');
    const bytes = await object.Body.transformToByteArray();
    if (bytes.length !== row.size || !looksLikeFormat(bytes, row.extension))
      throw new Error('Invalid format');
    const scanUrl = new URL(required('UPLOAD_SCAN_URL'));
    if (scanUrl.protocol !== 'https:') throw new Error('HTTPS scan endpoint required');
    const scan = await fetch(scanUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        Authorization: `Bearer ${required('UPLOAD_SCAN_SECRET')}`,
        'X-File-Extension': row.extension,
      },
      body: Buffer.from(bytes),
      signal: AbortSignal.timeout(12000),
    });
    if (!scan.ok) throw new Error('Scanner unavailable');
    const verdict = (await scan.json()) as { clean: boolean; format: string };
    const expected = row.extension === 'stp' ? 'step' : row.extension;
    if (verdict.clean !== true || verdict.format !== expected)
      throw new Error('Inspection rejected');
    // Write exactly the scanned bytes to a fresh key the browser cannot overwrite.
    const finalKey = `accepted/${randomUUID()}.${row.extension}`;
    await client.send(
      new PutObjectCommand({
        Bucket,
        Key: finalKey,
        Body: bytes,
        ContentType: 'application/octet-stream',
        ContentDisposition: 'attachment',
        ServerSideEncryption: 'AES256',
      }),
    );
    await db.query(`UPDATE uploads SET state='ready',object_key=$2 WHERE id=$1`, [id, finalKey]);
    await client.send(new DeleteObjectCommand({ Bucket, Key: row.object_key })).catch(() => {
      console.error(JSON.stringify({ event: 'quarantine_cleanup_deferred', uploadId: id }));
    });
    return { id, name: row.original_name };
  } catch {
    await db.query(`UPDATE uploads SET state='rejected' WHERE id=$1 AND state!='ready'`, [id]);
    await client.send(new DeleteObjectCommand({ Bucket, Key: row.object_key })).catch(() => {});
    throw new HttpError(
      422,
      'This file could not be verified. Please try another file, or send your enquiry without attachments.',
    );
  }
}
