/**
 * Clears the charity ("Collect as NGO") demo activity from the database so that side starts at ZERO: donation batches and everything hanging off them (claims, handovers, receipts,
 * distribution logs, delivery requests), the NGO-collection numbers in the impact stats, the charity notifications about donations, and the receipt numbering.
 * It does NOT touch: the charity accounts and their registration, restaurants, customers, orders, listings, the "expired food" impact numbers, certificates, or the audit log.
 *
 *   npm run db:clear-charity                       DRY RUN against the real schema: counts what would go, deletes nothing
 *   npm run db:clear-charity -- --scratch          dry run against the throw-away copy (schema sap_scratch)
 *   npm run db:clear-charity -- --apply            really delete (ONE transaction: all or nothing). Take a backup first (npm run db:backup)
 *   npm run db:clear-charity -- --scratch --apply
 */
import { Client } from "pg";
import { loadEnv } from "./lib/db-test";

const scratch = process.argv.includes("--scratch"), apply = process.argv.includes("--apply");
const NOTIFICATION_TYPES = ["new_donation", "donation_escalation", "priority_listing", "delivery_update"];
// children first, then the batches
const CHILD_TABLES = ["donation_handovers", "donation_claims", "donation_receipts", "distribution_logs", "delivery_requests"];

(async () => {
  const url = loadEnv().SUPABASE_DB_URL;
  if (!url) throw new Error("SUPABASE_DB_URL is not set in .env.local");
  const c = new Client({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 20_000 });
  await c.connect();
  const schema = scratch ? "sap_scratch" : "public";
  const where = scratch ? "the scratch copy (sap_scratch)" : "the REAL schema";
  try {
    await c.query(`set search_path = ${schema}, extensions`);
    const n = async (sql: string, p: unknown[] = []) => Number((await c.query(sql, p)).rows[0].n);
    // every table that points at donation_batches must be in the list, or a delete could leave orphans / fail halfway
    const refs = (await c.query(`select distinct cl.relname as t from pg_constraint k join pg_class cl on cl.oid = k.conrelid join pg_namespace ns on ns.oid = cl.relnamespace
                                 where k.contype = 'f' and k.confrelid = (select oid from pg_class where relname = 'donation_batches' and relnamespace = (select oid from pg_namespace where nspname = $1)) and ns.nspname = $1`, [schema])).rows.map((r) => r.t as string);
    const unknown = refs.filter((t) => !CHILD_TABLES.includes(t));
    if (unknown.length) throw new Error(`These tables point at donation_batches and the script does not know them: ${unknown.join(", ")}. Nothing was changed.`);

    const count = async () => { // (one query at a time on this connection)
      const r: Record<string, number> = { donation_batches: await n("select count(*)::int n from donation_batches") };
      for (const t of CHILD_TABLES) r[t] = await n(`select count(*)::int n from ${t}`);
      r["impact_events (ngo_collection)"] = await n("select count(*)::int n from impact_events where source = 'ngo_collection'");
      r["notifications (donation / priority / delivery)"] = await n("select count(*)::int n from notifications where type::text = any($1)", [NOTIFICATION_TYPES]);
      r.receipt_counters = await n("select count(*)::int n from receipt_counters");
      return r;
    };
    const before = await count();
    const open = await n("select count(*)::int n from donation_batches where status in ('Open','Claimed')");
    console.log(`Looking at ${where}. What is there now:`);
    for (const [k, v] of Object.entries(before)) console.log(`  ${k.padEnd(48)} ${v}`);
    console.log(`  (of the batches, ${open} are still Open or Claimed)`);
    if (!apply) { console.log("\nDry run: nothing was deleted. Add --apply to delete all of the above in one transaction."); return; }

    await c.query("begin");
    try {
      await c.query("update donation_batches set delivery_request_id = null where delivery_request_id is not null");
      for (const t of CHILD_TABLES) await c.query(`delete from ${t}`);
      await c.query("delete from donation_batches");
      await c.query("delete from impact_events where source = 'ngo_collection'");
      await c.query("delete from notifications where type::text = any($1)", [NOTIFICATION_TYPES]);
      await c.query("delete from receipt_counters");
      const after = await count();
      if (Object.values(after).some((v) => v !== 0)) throw new Error("Something is left after deleting, so everything was rolled back: " + JSON.stringify(after));
      await c.query("commit");
      console.log("\nDone (committed). Everything above is now 0.");
    } catch (e) { await c.query("rollback"); throw e; }
  } finally { await c.end().catch(() => undefined); }
})().catch((e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/\S+/g, "<url>")); process.exit(1); });
