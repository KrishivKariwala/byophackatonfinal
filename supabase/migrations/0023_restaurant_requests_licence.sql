-- SAVE A PLATE: "Add a restaurant" asks the same things a registration does: the food licence, the certificate and a declaration. Photos and the menu become
-- optional extras. The app now reads and writes these tables itself (lib/pg/spec.ts). ADDITIVE and REVERSIBLE (0023_restaurant_requests_licence.down.sql).
alter table restaurant_requests
  add column if not exists licence jsonb not null default '{}'::jsonb,
  add column if not exists documents text[] not null default '{}',
  add column if not exists declared boolean not null default false;
alter table restaurant_requests drop constraint if exists restaurant_requests_photos_check;
alter table restaurant_requests drop constraint if exists restaurant_requests_menu_check;
alter table restaurant_requests add constraint restaurant_requests_photos_check check (cardinality(photos) <= 12);
alter table restaurant_requests add constraint restaurant_requests_menu_check check (jsonb_typeof(menu) = 'array' and jsonb_array_length(menu) <= 40);
alter table restaurant_requests add constraint restaurant_requests_documents_check check (cardinality(documents) <= 4);
