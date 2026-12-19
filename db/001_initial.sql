CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY,
  idempotency_key uuid NOT NULL UNIQUE,
  payload_hash text NOT NULL,
  receipt uuid NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','quoted','closed')),
  closed_at timestamptz,
  CHECK(status!='closed' OR closed_at IS NOT NULL),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS uploads (
  id uuid PRIMARY KEY,
  session_hash text NOT NULL,
  object_key text NOT NULL UNIQUE,
  original_name text NOT NULL,
  size integer NOT NULL CHECK(size>0 AND size<=26214400),
  extension text NOT NULL CHECK(extension IN ('stl','step','stp','3mf','pdf')),
  state text NOT NULL DEFAULT 'issued' CHECK(state IN ('issued','scanning','ready','rejected')),
  lead_id uuid REFERENCES leads(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS notification_jobs (
  id uuid PRIMARY KEY,
  lead_id uuid NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
  state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','sent','failed')),
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  lease_token uuid,
  message_id text,
  last_error text,
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS notification_due ON notification_jobs(next_attempt_at) WHERE state='pending';
CREATE INDEX IF NOT EXISTS uploads_cleanup ON uploads(created_at);
CREATE TABLE IF NOT EXISTS worker_runs (name text PRIMARY KEY, last_success_at timestamptz NOT NULL);
