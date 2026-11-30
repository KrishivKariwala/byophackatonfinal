-- SAVE A PLATE: closing an account. The person's details are removed from the row; the row stays (orders, donations and receipts point at it) and is marked closed.
-- ADDITIVE and REVERSIBLE (0017_account_closure.down.sql).
alter table profiles add column if not exists deleted_at timestamptz;
