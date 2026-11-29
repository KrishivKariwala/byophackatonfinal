-- SAVE A PLATE: a donation-only item with no price could not be saved in Postgres (live bug found on the main site: "Something went wrong" on Quick list -> Publish).
-- A donation-only listing is never sold, so the Quick list form hides the price boxes and sends 0 for both prices. Migration 0011 let the RESCUE price be 0 for such listings
-- but the plain "original_price > 0" rule from 0001 was still there, so the database refused every price-less donation (the app's own demo store accepts 0, which is why only
-- Postgres showed it). Same exemption here. Sold listings still need an original price above 0. ADDITIVE and REVERSIBLE (0014_donation_only_original_price.down.sql).
alter table listings drop constraint listings_original_price_check;
alter table listings add constraint listings_original_price_check check (donation_only or original_price > 0);
