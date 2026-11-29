/**
 * Adds the demo restaurant owner and his three restaurants with a 3D kitchen (Paris Panini, Smash Guys, The Pizza Bakery: owner, vendor account, six outlets, membership) to a
 * DATABASE that already has data. It only ADDS what is missing and renames the owner and those six outlets; it never deletes or overwrites anything else. Safe to run again.
 * (The demo store tops itself up on every start; the database store does not write on its own, so this is the one-time step before turning the 3D kitchens on for the live site.)
 *
 *   npm run db:kitchens                 DRY RUN against the real schema: reads the database, prints what would be added, changes nothing
 *   npm run db:kitchens -- --scratch    dry run against the throw-away copy (schema sap_scratch)
 *   npm run db:kitchens -- --apply      really add them to the real schema (take a Supabase backup first)
 *   npm run db:kitchens -- --scratch --apply
 */
import { loadEnv } from "./lib/db-test";

const env = loadEnv();
process.env.SUPABASE_DB_URL = env.SUPABASE_DB_URL;
process.env.STORE = "supabase";
process.env.SESSION_SECRET ||= env.SESSION_SECRET || "kitchens-script-secret";
const scratch = process.argv.includes("--scratch"), apply = process.argv.includes("--apply");
if (scratch) process.env.PG_SCHEMA = "sap_scratch";

(async () => {
  const { pgRead } = await import("../lib/pg/store");
  const { closePool } = await import("../lib/pg/db");
  const { ensureKitchen } = await import("../lib/seed-kitchen");
  const { transaction } = await import("../lib/store");
  const where = scratch ? "the scratch copy (sap_scratch)" : "the REAL schema";
  const before = await pgRead();
  const trial = structuredClone(before);
  ensureKitchen(trial, Date.now());
  const count = (d: typeof before) => ({ profiles: d.profiles.length, vendors: d.vendors.length, outlets: d.outlets.length, memberships: d.memberships.length });
  const a = count(before), b = count(trial);
  const renamed = trial.outlets.filter((o) => { const old = before.outlets.find((x) => x.id === o.id); return old && (old.name !== o.name || old.address !== o.address || old.neighbourhood !== o.neighbourhood); }).map((o) => o.name);
  console.log(`Looking at ${where}: ${a.profiles} profiles, ${a.vendors} vendors, ${a.outlets} outlets, ${a.memberships} memberships.`);
  console.log(`Would add: ${b.profiles - a.profiles} profile, ${b.vendors - a.vendors} vendor, ${b.outlets - a.outlets} outlets, ${b.memberships - a.memberships} membership.`);
  if (renamed.length) console.log(`Would rename/move existing outlets: ${renamed.join(", ")}`);
  if (!apply) { console.log("Dry run: nothing was changed. Add --apply to do it."); await closePool(); return; }
  await transaction((tx) => { ensureKitchen(tx.db, tx.now); });
  const after = await pgRead();
  const c = count(after);
  console.log(`Done. Now ${c.profiles} profiles, ${c.vendors} vendors, ${c.outlets} outlets, ${c.memberships} memberships in ${where}.`);
  await closePool();
})().catch((e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/\S+/g, "<url>")); process.exit(1); });
