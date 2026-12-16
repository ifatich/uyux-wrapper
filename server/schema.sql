-- Apply only to a private PostgreSQL database, never to a public Git repository.
CREATE TABLE IF NOT EXISTS report_users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('designer', 'researcher', 'illustrator', 'engineer')),
  password_hash TEXT NOT NULL,
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS report_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES report_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS report_sessions_user_id_idx ON report_sessions(user_id);
CREATE TABLE IF NOT EXISTS report_login_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);
-- Reserved for the next step: each record is retrieved only using the session's user_id.
CREATE TABLE IF NOT EXISTS private_reports (
  owner_id UUID PRIMARY KEY REFERENCES report_users(id) ON DELETE CASCADE,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
