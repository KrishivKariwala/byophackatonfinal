-- Removes the licence, documents and declaration of restaurant requests and brings back the old minimums (requests with fewer photos or dishes must be removed first).
alter table restaurant_requests drop constraint if exists restaurant_requests_documents_check;
alter table restaurant_requests drop constraint if exists restaurant_requests_photos_check;
alter table restaurant_requests drop constraint if exists restaurant_requests_menu_check;
alter table restaurant_requests add constraint restaurant_requests_photos_check check (cardinality(photos) between 3 and 12);
alter table restaurant_requests add constraint restaurant_requests_menu_check check (jsonb_typeof(menu) = 'array' and jsonb_array_length(menu) between 3 and 40);
alter table restaurant_requests drop column if exists licence, drop column if exists documents, drop column if exists declared;
