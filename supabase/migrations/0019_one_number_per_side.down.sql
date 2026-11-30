-- Reverses 0019_one_number_per_side.sql. Restores one account per number / Google identity. It fails (and changes nothing) if a number or identity is
-- already used on two sides by then: remove or merge those accounts first.
drop index if exists profiles_phone_role_key;
drop index if exists profiles_google_sub_role_key;
create unique index if not exists profiles_google_sub_key on profiles (google_sub) where google_sub is not null;
create unique index if not exists profiles_phone_key on profiles ((right(regexp_replace(phone, '\D', '', 'g'), 10))) where phone is not null and regexp_replace(phone, '\D', '', 'g') <> '';
