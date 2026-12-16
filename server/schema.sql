-- Apply only to a private PostgreSQL database, never to a public Git repository.
CREATE TABLE IF NOT EXISTS report_users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('designer', 'researcher', 'illustrator', 'engineer')),
  password_hash TEXT NOT NULL,
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE report_users DROP CONSTRAINT IF EXISTS report_users_role_check;
ALTER TABLE report_users ADD CONSTRAINT report_users_role_check
  CHECK (role IN ('designer', 'researcher', 'illustrator', 'engineer', 'member'));
CREATE TABLE IF NOT EXISTS report_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES report_users(id) ON DELETE CASCADE,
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
  owner_id TEXT PRIMARY KEY REFERENCES report_users(id) ON DELETE CASCADE,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
