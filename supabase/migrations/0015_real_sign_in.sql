-- SAVE A PLATE: real sign-in (text-message codes and Google).
-- 1. otp_challenges: one row per code we send. We keep only a keyed hash of the code (never the code), when it expires, how many wrong guesses it has had, and whether it has been used,
--    so a code works once, for a few minutes, with a few tries. Counting recent rows per number and per network address is what limits how many texts one person can make us send.
--    Row-level security is on with no policy: only the app (the database owner) can read or write it, never the public API key.
-- 2. profiles.google_sub: the stable Google identity of a person who signed in with Google (one Google account = one account here).
-- 3. One phone number = one account, enforced by the database too (not only by the app): a unique index on the last 10 digits.
-- ADDITIVE and REVERSIBLE (0015_real_sign_in.down.sql).
create table otp_challenges (
  id uuid primary key default gen_random_uuid(),
  phone text not null,                         -- full international form, e.g. +919876543210
  purpose text not null check (purpose in ('signin', 'register')),
  role text,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  max_attempts int not null default 5,
  ip_hash text,
  created_at timestamptz not null default now(),
  consumed_at timestamptz
);
create index otp_challenges_phone_idx on otp_challenges (phone, created_at desc);
create index otp_challenges_ip_idx on otp_challenges (ip_hash, created_at desc);
alter table otp_challenges enable row level security;

alter table profiles add column google_sub text;
create unique index profiles_google_sub_key on profiles (google_sub) where google_sub is not null;

-- (skipped with a notice if two existing profiles already share a number: fix those, then create the index by hand)
do $$
begin
  create unique index profiles_phone_key on profiles ((right(regexp_replace(phone, '\D', '', 'g'), 10))) where phone is not null and regexp_replace(phone, '\D', '', 'g') <> '';
exception when unique_violation then
  raise notice 'profiles_phone_key not created: some profiles share a phone number';
end $$;
