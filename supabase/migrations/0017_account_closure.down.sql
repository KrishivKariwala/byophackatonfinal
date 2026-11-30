-- Reverses 0017_account_closure.sql. Accounts already closed stay anonymous; only the "closed" mark is forgotten.
alter table profiles drop column if exists deleted_at;
