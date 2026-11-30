-- SAVE A PLATE: the automatic 7-day pause after 3 no-shows in 30 days is now a switch, and it is OFF unless turned on.
-- Same function as 0010_app_clock.sql; only the pause asks the switch first. No-shows are still marked, the customer is still told,
-- and their food still goes to charity. A pause ordered by the admin is unchanged. To turn the automatic pause back on:
--   insert into settings (key, value) values ('no_show_suspension', '"on"') on conflict (key) do update set value = excluded.value;
-- REVERSIBLE (0021_no_show_pause_switch.down.sql).
create or replace function process_p1_jobs()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 set search_path = public, extensions
AS $function$
declare r record; b record; n record; cnt int;
begin
  -- 15 minutes left in the pickup window
  for r in select res.id, res.customer_id, res.ref, l.title from reservations res join listings l on l.id = res.listing_id
           where res.status in ('Reserved','Ready') and res.reminder_sent_at is null
             and l.window_end > app_now() and l.window_end <= app_now() + interval '15 minutes' for update of res skip locked loop
    update reservations set reminder_sent_at = app_now() where id = r.id;
    insert into notifications (user_id, type, text, payload) values (r.customer_id, 'pickup_reminder', '15 minutes left to collect ' || r.ref || ' (' || r.title || ').', jsonb_build_object('reservationId', r.id));
  end loop;
  -- no-shows: not scanned 15 minutes after pickup end
  for r in select res.id, res.customer_id, res.ref, res.listing_id, res.qty, res.vendor_id from reservations res join listings l on l.id = res.listing_id
           where res.status in ('Reserved','Ready') and l.window_end + interval '15 minutes' <= app_now() for update of res skip locked loop
    update reservations set status = 'No-show', no_show_at = app_now() where id = r.id;
    insert into notifications (user_id, type, text, payload) values (r.customer_id, 'no_show', r.ref || ' was marked a no-show.', jsonb_build_object('reservationId', r.id));
    select count(*) into cnt from reservations where customer_id = r.customer_id and status = 'No-show' and no_show_at >= app_now() - interval '30 days';
    if cnt >= 3 and coalesce((select value #>> '{}' from settings where key = 'no_show_suspension'), 'off') = 'on' then
      update profiles set suspended_until = app_now() + interval '7 days', suspend_reason = 'Reservations paused for 7 days after 3 no-shows in 30 days.'
       where id = r.customer_id and (suspended_until is null or suspended_until <= app_now());
    end if;
  end loop;
  -- offer no-show units to charity (donate-the-rest flow), one batch per listing
  for b in select l.* , (select coalesce(sum(qty),0) from reservations x where x.listing_id = l.id and x.status = 'No-show') as ns
           from listings l where l.donate_rest and l.status = 'Expired'
             and exists (select 1 from reservations x where x.listing_id = l.id and x.status = 'No-show')
             and not exists (select 1 from donation_batches d where d.listing_id = l.id and d.origin = 'no_show') loop
    if coalesce(b.safe_until, 'infinity') > app_now() and least(b.window_end + interval '2 hours', coalesce(b.safe_until, 'infinity')) > app_now() then
      insert into donation_batches (ref, listing_id, vendor_id, outlet_id, qty, collect_by, vendor_instruction, origin)
        values ('DON-' || nextval('reservation_ref_seq'), b.id, b.vendor_id, b.outlet_id, b.ns,
                least(b.window_end + interval '2 hours', coalesce(b.safe_until, 'infinity')), 'No-show units offered to charity', 'no_show');
    end if;
  end loop;
  -- escalate unclaimed batches 60 minutes before the deadline to verified charities within 10 km
  for b in select d.*, o.location as loc from donation_batches d join outlets o on o.id = d.outlet_id
           where d.status = 'Open' and d.escalated_at is null and d.collect_by - interval '60 minutes' <= app_now() for update of d skip locked loop
    update donation_batches set escalated_at = app_now() where id = b.id;
    for n in select owner_id from ngos where status = 'Approved' and st_dwithin(location, b.loc, 10000) loop
      insert into notifications (user_id, type, text, payload) values (n.owner_id, 'donation_escalation', 'Still unclaimed: ' || b.qty || ' meals. Collect before the deadline.', jsonb_build_object('batchId', b.id));
    end loop;
  end loop;
  -- leftovers that were not donated count as wasted
  insert into impact_events (source, ref_id, units, vendor_id, neighbourhood, type, listing_id, qty, kg_est, co2e_kg)
    select 'expired', l.id, l.qty_available, l.vendor_id, o.neighbourhood, 'wasted', l.id, l.qty_available, l.qty_available * 0.4, l.qty_available * 0.4 * 2.5
      from listings l join outlets o on o.id = l.outlet_id
     where l.status = 'Expired' and not l.donate_rest and not l.donation_only and l.qty_available > 0 and l.donation_processed_at is null
    on conflict do nothing;
  update listings set donation_processed_at = app_now() where status = 'Expired' and not donate_rest and not donation_only and donation_processed_at is null;
end $function$;
