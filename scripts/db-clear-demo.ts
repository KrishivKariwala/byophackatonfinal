/**
 * Clears the made-up (demo) data from the database, so the admin's numbers start at ZERO.
 * REMOVES: every order, payment, listing, donation, impact figure, rating, report, notification and certificate, and every demo restaurant and charity that is
 * not in KEEP below (their applications, outlets and team memberships with them).
 * KEEPS: the accounts, the audit log and the settings history, platform settings, uploaded files, and the restaurants and charities in KEEP.
 * It REFUSES to run if any of what it would remove belongs to a real (non-demo) account. One transaction: all or nothing.
 *
 *   npm run db:clear-demo                          DRY RUN against the real schema: says what would go, changes nothing
 *   npm run db:clear-demo -- --apply               really delete. Take a backup first (npm run db:backup): this cannot be undone
 *   npm run db:clear-demo -- --scratch [--apply]   the same on the throw-away copy (schema sap_scratch)
 */
import { Client } from "pg";
import { loadEnv } from "./lib/db-test";

const KEEP_VENDORS = ["Paris Panini (Demo)", "Crumb & Co. Bakery (Demo)", "Masala Lane Kitchen (Demo)"];
const KEEP_NGOS = ["Hope Shelter Trust (Demo)", "Annapurna Community Kitchen (Demo)"];
/** emptied completely. TRUNCATE without CASCADE refuses if another table points at one of these, so nothing outside this list can be taken along by accident. */
const ACTIVITY = [
  "reservation_events", "pickup_events", "pickup_codes", "refunds", "payments", "credit_ledger", "referrals", "reviews", "reports", "notifications", "follows",
  "moderation_actions", "impact_certificates", "impact_events", "inventory_movements", "listing_images", "listing_price_steps", "listing_templates", "recurring_schedules",
  "delivery_requests", "distribution_logs", "donation_claims", "donation_handovers", "donation_receipts", "donation_batches", "reservations", "checkout_holds", "listings",
  "processed_webhooks", "receipt_counters", "restaurant_request_messages", "restaurant_requests", "staff_invites", "application_messages", "otp_challenges",
];

const scratch = process.argv.includes("--scratch"), apply = process.argv.includes("--apply");

(async () => {
  const url = loadEnv().SUPABASE_DB_URL;
  if (!url) throw new Error("SUPABASE_DB_URL is not set in .env.local");
  const c = new Client({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 20_000 });
  await c.connect();
  const schema = scratch ? "sap_scratch" : "public";
  try {
    await c.query(`set search_path = ${schema}, extensions`);
    const rows = async (sql: string, p: unknown[] = []) => (await c.query(sql, p)).rows;
    const n = async (sql: string, p: unknown[] = []) => Number((await rows(sql, p))[0].n);
    const present = new Set((await rows("select table_name t from information_schema.tables where table_schema = $1 and table_type = 'BASE TABLE'", [schema])).map((r) => r.t as string));
    const activity = ACTIVITY.filter((t) => present.has(t));

    const vendors = await rows("select v.id, v.business_name name, p.is_demo demo from vendors v join profiles p on p.id = v.owner_id order by 2");
    const ngos = await rows("select n.id, n.org_name name, p.is_demo demo from ngos n join profiles p on p.id = n.owner_id order by 2");
    for (const [kind, keep, list] of [["restaurant", KEEP_VENDORS, vendors], ["charity", KEEP_NGOS, ngos]] as const) {
      const lost = keep.filter((k) => !list.some((r) => r.name === k));
      if (lost.length) throw new Error(`A ${kind} that should be kept was not found: ${lost.join(", ")}. Nothing was changed.`);
    }
    const goneVendors = vendors.filter((v) => !KEEP_VENDORS.includes(v.name)), goneNgos = ngos.filter((x) => !KEEP_NGOS.includes(x.name));
    const real = [...goneVendors, ...goneNgos].filter((r) => !r.demo).length
      + (present.has("reservations") ? await n("select count(*)::int n from reservations r join profiles p on p.id = r.customer_id where not p.is_demo") : 0)
      + await n("select count(*)::int n from listings l join vendors v on v.id = l.vendor_id join profiles p on p.id = v.owner_id where not p.is_demo");
    if (real > 0) throw new Error(`${real} record(s) that would be removed belong to real (non-demo) accounts. Nothing was changed: decide about those first.`);

    console.log(`Looking at ${scratch ? "the scratch copy (sap_scratch)" : "the REAL schema"}.`);
    console.log("Activity that would be removed:");
    for (const t of activity) { const k = await n(`select count(*)::int n from ${t}`); if (k) console.log(`  ${t.padEnd(30)} ${k}`); }
    console.log(`Restaurants removed (${goneVendors.length}): ${goneVendors.map((v) => v.name).join("; ") || "none"}`);
    console.log(`Charities removed (${goneNgos.length}): ${goneNgos.map((x) => x.name).join("; ") || "none"}`);
    console.log(`Kept: ${[...KEEP_VENDORS, ...KEEP_NGOS].join("; ")}. Accounts, audit log and settings are not touched.`);
    if (!apply) { console.log("\nDry run: nothing was changed. Add --apply to delete (take a backup first)."); return; }

    await c.query("begin");
    try {
      await c.query(`truncate table ${activity.join(", ")}`);
      const v = goneVendors.map((x) => x.id), g = goneNgos.map((x) => x.id);
      await c.query("delete from memberships where vendor_id = any($1)", [v]);
      await c.query("delete from vendor_applications where vendor_id = any($1)", [v]);
      await c.query("delete from outlets where vendor_id = any($1)", [v]);
      await c.query("delete from vendors where id = any($1)", [v]);
      await c.query("delete from ngo_applications where ngo_id = any($1)", [g]);
      await c.query("delete from ngos where id = any($1)", [g]);
      // figures that were worked out from what has just gone
      await c.query("update vendors set rating_avg = null, rating_count = 0");
      await c.query("update profiles set suspended_until = null, suspend_reason = null where suspended_until is not null or suspend_reason is not null");
      const left = { vendors: await n("select count(*)::int n from vendors"), ngos: await n("select count(*)::int n from ngos") };
      if (left.vendors !== KEEP_VENDORS.length || left.ngos !== KEEP_NGOS.length) throw new Error(`Unexpected result (${JSON.stringify(left)}), so everything was rolled back.`);
      await c.query("commit");
      console.log(`\nDone. ${left.vendors} restaurants and ${left.ngos} charities remain; all activity figures are zero.`);
    } catch (e) { await c.query("rollback"); throw e; }
  } finally { await c.end().catch(() => undefined); }
})().catch((e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/\S+/g, "<url>")); process.exit(1); });
