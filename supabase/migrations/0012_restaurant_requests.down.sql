-- Reverses 0012_restaurant_requests.sql. Deletes every restaurant request and its chat (outlets that approvals created are kept).
-- (The 'restaurant_request' value added to notification_type stays: Postgres cannot drop an enum value; it is harmless.)
drop function if exists decide_restaurant_request(uuid, text, text);
drop function if exists post_request_message(uuid, text, text[]);
drop function if exists withdraw_restaurant_request(uuid);
drop function if exists resubmit_restaurant_request(uuid, jsonb, text);
drop function if exists submit_restaurant_request(jsonb);
drop function if exists rr_log(uuid, text, text, text[]);
drop table if exists restaurant_request_messages;
drop table if exists restaurant_requests;
drop sequence if exists restaurant_request_seq;
drop type if exists request_status;
