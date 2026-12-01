-- SAVE A PLATE: passwords, sessions that can be ended, shared limits on wrong attempts, and the database's public API closed.
-- ADDITIVE. 0022_passwords_and_lockdown.down.sql removes the three tables (it deliberately does not re-open the public API).

-- scrypt hashes only (lib/passwords.ts). No password is ever stored.
create table if not exists credentials (
  user_id uuid primary key references profiles(id) on delete cascade,
  password_hash text not null,
  changed_at timestamptz not null default now()
);
-- sessions that were signed out, kept until they would have expired anyway
create table if not exists revoked_sessions (
  session_id text primary key,
  expires_at timestamptz not null
);
-- wrong passwords and codes, counted here so every server instance sees the same limit
create table if not exists auth_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  at timestamptz not null default now()
);
create index if not exists auth_attempts_key_at on auth_attempts (key, at);
alter table credentials enable row level security;
alter table revoked_sessions enable row level security;
alter table auth_attempts enable row level security;

-- Only the app's own server talks to this database (it connects as the owner). Supabase's browser roles are not used by the app at all, so they get nothing:
-- no tables, no sequences, no functions. Before this, a few privileged functions could be called with the public key without signing in.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
