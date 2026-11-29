-- Reverses 0014_donation_only_original_price.sql. Fails if a donation-only listing with original price 0 exists; delete those first.
alter table listings drop constraint listings_original_price_check;
alter table listings add constraint listings_original_price_check check (original_price > 0);
