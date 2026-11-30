-- SAVE A PLATE: one phone number (and one Google account) = one account PER SIDE. The same person can be a customer, a vendor and an NGO.
-- Replaces the one-account-per-number indexes of 0015. ADDITIVE and REVERSIBLE (0019_one_number_per_side.down.sql).
drop index if exists profiles_phone_key;
drop index if exists profiles_google_sub_key;
create unique index if not exists profiles_google_sub_role_key on profiles (google_sub, role) where google_sub is not null;
-- (skipped with a notice if two profiles on the SAME side already share a number: fix those, then create the index by hand)
do $$
begin
  create unique index if not exists profiles_phone_role_key on profiles ((right(regexp_replace(phone, '\D', '', 'g'), 10)), role) where phone is not null and regexp_replace(phone, '\D', '', 'g') <> '';
exception when unique_violation then
  raise notice 'profiles_phone_role_key not created: some profiles on the same side share a phone number';
end $$;
