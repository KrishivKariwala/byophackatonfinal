-- SAVE A PLATE: uploaded files (licence and registration documents, logos, food photos, chat and report attachments) kept in the database.
-- Before this they were written to the server's temporary folder, which a serverless host throws away, so on the live site they disappeared.
-- Row-level security is on with no policy: only the app (the database owner) can read or write them, never the public API key; who may open a file
-- is decided by the app (app/api/uploads/[name]). ADDITIVE and REVERSIBLE (0018_uploads.down.sql, which DELETES the stored files).
create table if not exists uploads (
  name text primary key check (name ~ '^[A-Za-z0-9_.-]+$'),          -- "<user id>-<random>.<ext>": the last part of /api/uploads/<name>
  user_id text not null,                                             -- who uploaded it
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  data bytea not null,
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 3145728),
  created_at timestamptz not null default now()
);
create index if not exists uploads_user_idx on uploads (user_id);
alter table uploads enable row level security;
