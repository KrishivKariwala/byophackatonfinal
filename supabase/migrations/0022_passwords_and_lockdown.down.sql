-- Removes the password tables. Everyone with a password would have to register again.
-- The public (anon / authenticated) privileges are NOT given back: opening the database's public API again should be a deliberate, separate step.
drop table if exists auth_attempts;
drop table if exists revoked_sessions;
drop table if exists credentials;
