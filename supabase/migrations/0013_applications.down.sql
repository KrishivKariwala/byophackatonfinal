-- Reverses 0013_applications.sql. Deletes every registration chat message and the stored answers (vendors and ngos themselves are kept).
-- (The 'application' value added to notification_type stays: Postgres cannot drop an enum value; it is harmless.)
drop function if exists post_application_message(text, uuid, text, text[]);
drop function if exists request_application_info(text, uuid, text);
drop function if exists app_log(text, uuid, text, text, text[]);
drop function if exists app_status(text, uuid);
drop function if exists app_owner(text, uuid);
drop table if exists application_messages;
alter table ngos drop column if exists details, drop column if exists needs_info;
alter table vendors drop column if exists details, drop column if exists needs_info;
