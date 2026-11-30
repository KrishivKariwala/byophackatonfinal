-- Reverses 0015_real_sign_in.sql. Sign-in codes already sent are lost (they are short-lived anyway); Google identities already linked are forgotten.
drop index if exists profiles_phone_key;
drop index if exists profiles_google_sub_key;
alter table profiles drop column if exists google_sub;
drop table if exists otp_challenges;
