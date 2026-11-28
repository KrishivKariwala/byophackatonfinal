-- SAVE A PLATE: registration of vendors and NGOs (they register, answer verification questions, an admin verifies them; a chat in between).
-- STATUS: written to mirror lib/applications.ts and the submit*ApplicationTx functions in lib/services.ts, NOT yet run against a real Postgres and NOT yet wired
-- to the app: until it is, registration runs on the demo store only. See docs/REGISTRATION.md for the steps.
--
-- Workflow:  register (phone code) -> answer the questions (the vendors / ngos row is created as 'Pending') -> admin verifies, rejects with a reason, or asks
--            for more ("needs_info") -> they talk in the chat, the applicant edits and sends again -> approved: they can list / collect food.
-- The vendors / ngos row IS the application; this file adds what the questions and the chat need. The approve / reject step is the one that exists already.

alter type notification_type add value if not exists 'application';

alter table vendors add column needs_info boolean not null default false, add column details jsonb not null default '{}'::jsonb;
alter table ngos    add column needs_info boolean not null default false, add column details jsonb not null default '{}'::jsonb;
-- (the licence / registration files stay in vendor_applications.documents and ngo_applications.registration_docs; the logo in vendors.logo_url, all from earlier migrations)

create table application_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('vendor','ngo')),
  application_id uuid not null,            -- vendors.id or ngos.id, depending on kind
  author_id uuid not null references profiles(id),
  author_role text not null check (author_role in ('applicant','admin')),
  type text not null check (type in ('message','submitted','resubmitted','info_request','approved','rejected')),
  body text not null default '' check (char_length(body) <= 2000),
  attachments text[] not null default '{}' check (cardinality(attachments) <= 4),
  created_at timestamptz not null default now()
);
create index application_messages_app on application_messages (kind, application_id, created_at);

-- ---------------------------------------------------------------- row-level security: read only; every write is a function below
alter table application_messages enable row level security;
create policy am_read on application_messages for select using (
  auth_role() = 'admin'
  or (kind = 'vendor' and exists (select 1 from vendors v where v.id = application_id and v.owner_id = auth.uid()))
  or (kind = 'ngo'    and exists (select 1 from ngos n   where n.id = application_id and n.owner_id = auth.uid())));
revoke insert, update, delete on application_messages from anon, authenticated;

-- ---------------------------------------------------------------- one function per step
create or replace function app_owner(p_kind text, p_id uuid) returns uuid language sql stable security definer set search_path = public as $$
  select case when p_kind = 'vendor' then (select owner_id from vendors where id = p_id) else (select owner_id from ngos where id = p_id) end $$;
create or replace function app_status(p_kind text, p_id uuid) returns text language sql stable security definer set search_path = public as $$
  select case when p_kind = 'vendor' then (select status::text from vendors where id = p_id) else (select status::text from ngos where id = p_id) end $$;

create or replace function app_log(p_kind text, p_id uuid, p_type text, p_body text, p_attachments text[]) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into application_messages (kind, application_id, author_id, author_role, type, body, attachments)
  values (p_kind, p_id, auth.uid(), case when auth_role() = 'admin' then 'admin' else 'applicant' end, p_type, coalesce(p_body, ''), coalesce(p_attachments, '{}'));
end $$;

-- admin: ask the applicant for more details (stays 'Pending', marked as waiting for their answer)
create or replace function request_application_info(p_kind text, p_id uuid, p_note text) returns void language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  if auth_role() <> 'admin' then raise exception 'forbidden' using errcode = '42501'; end if;
  owner := app_owner(p_kind, p_id);
  if owner is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if app_status(p_kind, p_id) = 'Approved' then raise exception 'request_closed'; end if;
  if coalesce(btrim(p_note), '') = '' then raise exception 'details_required'; end if;
  if p_kind = 'vendor' then update vendors set status = 'Pending', needs_info = true, rejection_reason = null where id = p_id;
  else update ngos set status = 'Pending', needs_info = true, rejection_reason = null where id = p_id; end if;
  perform app_log(p_kind, p_id, 'info_request', p_note, '{}');
  insert into notifications (user_id, type, text, payload)
    values (owner, 'application', 'The admin needs more details for your registration: open it to reply.', jsonb_build_object('kind', p_kind, 'id', p_id, 'key', 'applicationInfo'));
end $$;

-- either side: a message in the chat (closed after a rejection, until the applicant sends new answers)
create or replace function post_application_message(p_kind text, p_id uuid, p_body text, p_attachments text[]) returns void language plpgsql security definer set search_path = public as $$
declare owner uuid; nm text;
begin
  owner := app_owner(p_kind, p_id);
  if owner is null or not (auth_role() = 'admin' or owner = auth.uid()) then raise exception 'not_found' using errcode = 'P0002'; end if;
  if app_status(p_kind, p_id) = 'Rejected' then raise exception 'request_closed'; end if;
  if coalesce(p_body, '') = '' and cardinality(coalesce(p_attachments, '{}')) = 0 then raise exception 'field_required'; end if;
  perform app_log(p_kind, p_id, 'message', p_body, p_attachments);
  nm := case when p_kind = 'vendor' then (select business_name from vendors where id = p_id) else (select org_name from ngos where id = p_id) end;
  if auth_role() = 'admin' then
    insert into notifications (user_id, type, text, payload) values (owner, 'application', 'New message on the registration of ' || nm || '.', jsonb_build_object('kind', p_kind, 'id', p_id, 'key', 'applicationMessage'));
  else
    insert into notifications (user_id, type, text, payload) select id, 'application', 'New message on the registration of ' || nm || '.', jsonb_build_object('kind', p_kind, 'id', p_id, 'key', 'applicationMessage') from profiles where role = 'admin';
  end if;
end $$;

grant execute on function request_application_info(text, uuid, text), post_application_message(text, uuid, text, text[]) to authenticated;
-- NOT included here, on purpose: writing the answers (vendors / ngos row, its first outlet, details) when someone registers or sends again, and logging the
-- 'submitted' / 'resubmitted' / 'approved' / 'rejected' lines in the chat. The adapter does those inside the existing submit and approve transactions
-- (lib/services.ts submitVendorApplicationTx, submitNgoApplicationTx, setApproval), calling app_log from there.
