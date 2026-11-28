-- SAVE A PLATE: restaurant requests (how a restaurant gets listed).
-- STATUS: written to mirror lib/restaurant-requests.ts exactly, NOT yet run against a real Postgres and NOT yet wired to the app: until it is, the app only runs
-- requests on the demo store (the API answers "not available" on a database store unless RESTAURANT_REQUESTS_PG=1). See docs/RESTAURANT_REQUESTS.md for the steps.
--
-- Workflow:  vendor submits ("Submitted")  ->  admin approves, rejects, or asks for more ("Needs info")  ->  they talk in the chat, the vendor edits and
--            resubmits  ->  an admin approves and the restaurant's first outlet is created in the same transaction. Nothing is listed before that.
-- All state changes go through the functions at the bottom (security definer), so a client can never set a status or create an outlet by itself.

-- (a new enum value is usable from the next transaction on; the functions below only use it when they run)
alter type notification_type add value if not exists 'restaurant_request';

create type request_status as enum ('Submitted','Needs info','Approved','Rejected','Withdrawn');
create sequence restaurant_request_seq start 1001;

create table restaurant_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default ('RR-' || nextval('restaurant_request_seq')),
  vendor_id uuid not null references vendors(id),
  submitted_by uuid not null references profiles(id),
  restaurant_name text not null check (char_length(restaurant_name) between 2 and 60 and position('·' in restaurant_name) = 0),
  tagline text check (char_length(tagline) <= 80),
  cuisine text check (char_length(cuisine) <= 60),
  -- { name, address, neighbourhood, lat, lng, hours? }: the first outlet that approval creates
  branch jsonb not null check (branch ? 'name' and branch ? 'address' and branch ? 'neighbourhood' and branch ? 'lat' and branch ? 'lng'),
  -- { name, phone, email?, bestTime? }
  contact jsonb not null check (contact ? 'name' and contact ? 'phone'),
  -- { styles[], colors[], fontFeel?, room?, mood?, links[], logoUrl? }: what the team builds the restaurant's own look from
  theme jsonb not null default '{}'::jsonb,
  photos text[] not null check (cardinality(photos) between 3 and 12),
  menu jsonb not null check (jsonb_typeof(menu) = 'array' and jsonb_array_length(menu) between 3 and 40),
  status request_status not null default 'Submitted',
  revision int not null default 1,
  decided_by uuid references profiles(id), decided_at timestamptz, decision_note text,
  outlet_id uuid references outlets(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- one waiting request per restaurant name and vendor
create unique index restaurant_requests_open_name on restaurant_requests (vendor_id, lower(restaurant_name)) where status in ('Submitted','Needs info');
create index restaurant_requests_status on restaurant_requests (status, updated_at desc);

create table restaurant_request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references restaurant_requests(id) on delete cascade,
  author_id uuid not null references profiles(id),
  author_role text not null check (author_role in ('vendor','admin')),
  kind text not null check (kind in ('message','submitted','resubmitted','info_request','approved','rejected','withdrawn')),
  body text not null default '' check (char_length(body) <= 2000),
  attachments text[] not null default '{}' check (cardinality(attachments) <= 4),
  created_at timestamptz not null default now()
);
create index restaurant_request_messages_req on restaurant_request_messages (request_id, created_at);

-- ---------------------------------------------------------------- row-level security: read only; every write is a function below
alter table restaurant_requests enable row level security;
alter table restaurant_request_messages enable row level security;
create policy rr_read on restaurant_requests for select using (auth_role() = 'admin' or vendor_id in (select my_vendor_ids()));
create policy rrm_read on restaurant_request_messages for select using (
  exists (select 1 from restaurant_requests r where r.id = request_id and (auth_role() = 'admin' or r.vendor_id in (select my_vendor_ids()))));
revoke insert, update, delete on restaurant_requests, restaurant_request_messages from anon, authenticated;

-- ---------------------------------------------------------------- the workflow, one function per step
create or replace function rr_log(p_req uuid, p_kind text, p_body text, p_attachments text[]) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into restaurant_request_messages (request_id, author_id, author_role, kind, body, attachments)
  values (p_req, auth.uid(), case when auth_role() = 'admin' then 'admin' else 'vendor' end, p_kind, coalesce(p_body, ''), coalesce(p_attachments, '{}'));
  update restaurant_requests set updated_at = now() where id = p_req;
end $$;

-- vendor: send in a new request. p is the same JSON the API takes (restaurantName, tagline, cuisine, branch, contact, theme, photos, menu).
create or replace function submit_restaurant_request(p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid; rid uuid;
begin
  if auth_role() <> 'vendor' then raise exception 'forbidden' using errcode = '42501'; end if;
  select vendor_id into v from memberships where user_id = auth.uid() and revoked_at is null and role in ('owner','manager') limit 1;
  if v is null or not exists (select 1 from vendors where id = v and status = 'Approved') then raise exception 'approval_required' using errcode = '42501'; end if;
  if (select count(*) from restaurant_requests where vendor_id = v and status in ('Submitted','Needs info')) >= 5 then raise exception 'request_limit'; end if;
  insert into restaurant_requests (vendor_id, submitted_by, restaurant_name, tagline, cuisine, branch, contact, theme, photos, menu)
  values (v, auth.uid(), p->>'restaurantName', nullif(p->>'tagline',''), nullif(p->>'cuisine',''), p->'branch', p->'contact', coalesce(p->'theme','{}'::jsonb),
          array(select jsonb_array_elements_text(p->'photos')), p->'menu')
  returning id into rid;                                    -- the unique index raises on a second waiting request of the same name
  perform rr_log(rid, 'submitted', '', '{}');
  insert into notifications (user_id, type, text, payload)
    select id, 'restaurant_request', 'New restaurant request ' || (select ref from restaurant_requests where id = rid) || ': ' || (p->>'restaurantName') || '.', jsonb_build_object('requestId', rid, 'key', 'restaurantRequestNew')
      from profiles where role = 'admin';
  return rid;
end $$;

-- vendor: fix a request the admin sent back and send it in again
create or replace function resubmit_restaurant_request(p_id uuid, p jsonb, p_note text) returns void language plpgsql security definer set search_path = public as $$
declare r restaurant_requests;
begin
  select * into r from restaurant_requests where id = p_id for update;
  if not found or not (r.vendor_id in (select my_vendor_ids())) then raise exception 'not_found' using errcode = 'P0002'; end if;
  if r.status <> 'Needs info' then raise exception 'request_locked'; end if;
  update restaurant_requests set restaurant_name = p->>'restaurantName', tagline = nullif(p->>'tagline',''), cuisine = nullif(p->>'cuisine',''), branch = p->'branch', contact = p->'contact',
         theme = coalesce(p->'theme','{}'::jsonb), photos = array(select jsonb_array_elements_text(p->'photos')), menu = p->'menu', status = 'Submitted', revision = revision + 1 where id = p_id;
  perform rr_log(p_id, 'resubmitted', p_note, '{}');
end $$;

create or replace function withdraw_restaurant_request(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update restaurant_requests set status = 'Withdrawn' where id = p_id and vendor_id in (select my_vendor_ids()) and status in ('Submitted','Needs info');
  if not found then raise exception 'request_closed'; end if;
  perform rr_log(p_id, 'withdrawn', '', '{}');
end $$;

-- either side: a message in the chat (open while the request is waiting, and after it is approved)
create or replace function post_request_message(p_id uuid, p_body text, p_attachments text[]) returns void language plpgsql security definer set search_path = public as $$
declare r restaurant_requests;
begin
  select * into r from restaurant_requests where id = p_id;
  if not found or not (auth_role() = 'admin' or r.vendor_id in (select my_vendor_ids())) then raise exception 'not_found' using errcode = 'P0002'; end if;
  if r.status not in ('Submitted','Needs info','Approved') then raise exception 'request_closed'; end if;
  if coalesce(p_body,'') = '' and cardinality(coalesce(p_attachments,'{}')) = 0 then raise exception 'field_required'; end if;
  perform rr_log(p_id, 'message', p_body, p_attachments);
  if auth_role() = 'admin' then
    insert into notifications (user_id, type, text, payload) values (r.submitted_by, 'restaurant_request', 'New message on ' || r.ref || ' (' || r.restaurant_name || ').', jsonb_build_object('requestId', p_id, 'key', 'restaurantRequestMessage'));
  else
    insert into notifications (user_id, type, text, payload) select id, 'restaurant_request', 'New message on ' || r.ref || ' (' || r.restaurant_name || ').', jsonb_build_object('requestId', p_id, 'key', 'restaurantRequestMessage') from profiles where role = 'admin';
  end if;
end $$;

-- admin: approve (creates the first outlet in the same transaction), ask for more details, or reject. Returns the new outlet's id when approving.
create or replace function decide_restaurant_request(p_id uuid, p_decision text, p_note text) returns uuid language plpgsql security definer set search_path = public as $$
declare r restaurant_requests; oid uuid;
begin
  if auth_role() <> 'admin' then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into r from restaurant_requests where id = p_id for update;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  if r.status not in ('Submitted','Needs info') then raise exception 'request_closed'; end if;
  if p_decision in ('needs_info','reject') and coalesce(btrim(p_note),'') = '' then raise exception 'note_required'; end if;
  if p_decision = 'needs_info' then
    update restaurant_requests set status = 'Needs info' where id = p_id;
    perform rr_log(p_id, 'info_request', p_note, '{}');
  elsif p_decision = 'reject' then
    update restaurant_requests set status = 'Rejected', decided_by = auth.uid(), decided_at = now(), decision_note = p_note where id = p_id;
    perform rr_log(p_id, 'rejected', p_note, '{}');
  elsif p_decision = 'approve' then
    insert into outlets (vendor_id, name, address, neighbourhood, lat, lng, hours, pay_at_pickup)
    values (r.vendor_id, r.restaurant_name || ' · ' || (r.branch->>'name'), r.branch->>'address', r.branch->>'neighbourhood',
            (r.branch->>'lat')::numeric, (r.branch->>'lng')::numeric, coalesce(r.branch->>'hours','10:00-23:00'), false)
    returning id into oid;
    update restaurant_requests set status = 'Approved', decided_by = auth.uid(), decided_at = now(), decision_note = nullif(p_note,''), outlet_id = oid where id = p_id;
    perform rr_log(p_id, 'approved', p_note, '{}');
  else
    raise exception 'action_invalid';
  end if;
  insert into notifications (user_id, type, text, payload)
  values (r.submitted_by, 'restaurant_request',
          case p_decision when 'approve' then r.restaurant_name || ' was approved and is now on your restaurants page.'
                          when 'reject' then r.restaurant_name || ' was not approved: ' || p_note
                          else 'More details needed for ' || r.restaurant_name || ' (' || r.ref || '): open the request to reply.' end,
          jsonb_build_object('requestId', p_id, 'outletId', oid, 'key', case p_decision when 'approve' then 'restaurantRequestApproved' when 'reject' then 'restaurantRequestRejected' else 'restaurantRequestInfo' end));
  return oid;
end $$;

revoke all on function submit_restaurant_request(jsonb), resubmit_restaurant_request(uuid, jsonb, text), withdraw_restaurant_request(uuid), post_request_message(uuid, text, text[]), decide_restaurant_request(uuid, text, text) from public, anon;
grant execute on function submit_restaurant_request(jsonb), resubmit_restaurant_request(uuid, jsonb, text), withdraw_restaurant_request(uuid), post_request_message(uuid, text, text[]), decide_restaurant_request(uuid, text, text) to authenticated;

-- live chat: new messages reach both sides without a reload (skipped quietly where Realtime is not set up)
do $$ begin alter publication supabase_realtime add table restaurant_request_messages; exception when others then null; end $$;
