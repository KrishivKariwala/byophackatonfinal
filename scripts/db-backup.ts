/**
 * A READ-ONLY copy of the database to files on this computer (for plans without Supabase backups). It opens one read-only transaction, reads every table of the `public`
 * schema (plus the ids of the sign-in accounts), and writes one JSON file per table and a manifest with the row counts. It changes nothing in the database and prints no row contents.
 *   npm run db:backup                      writes to ~/Desktop/save-a-plate-backups/<date-time>/
 *   npm run db:backup -- /some/other/folder
 * Keep the folder private: it holds the app's data. It is outside the project so it can never be committed.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "pg";
import { loadEnv } from "./lib/db-test";

(async () => {
  const url = loadEnv().SUPABASE_DB_URL;
  if (!url) throw new Error("SUPABASE_DB_URL is not set in .env.local");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const out = path.resolve(process.argv[2] || path.join(os.homedir(), "Desktop", "save-a-plate-backups", stamp));
  fs.mkdirSync(out, { recursive: true, mode: 0o700 });
  const c = new Client({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 20_000 });
  await c.connect();
  const manifest: Record<string, unknown> = { takenAt: new Date().toISOString(), schema: "public", tables: {} as Record<string, number> };
  try {
    await c.query("begin transaction read only");
    const tables = (await c.query("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name")).rows.map((r) => r.table_name as string);
    const cols = (await c.query("select table_name, column_name, data_type, is_nullable from information_schema.columns where table_schema = 'public' order by table_name, ordinal_position")).rows;
    fs.writeFileSync(path.join(out, "_columns.json"), JSON.stringify(cols, null, 1), { mode: 0o600 });
    for (const t of tables) {
      const rows = (await c.query(`select to_jsonb(x) as j from public."${t.replace(/"/g, "")}" x`)).rows.map((r) => r.j);
      fs.writeFileSync(path.join(out, `${t}.json`), JSON.stringify(rows), { mode: 0o600 });
      (manifest.tables as Record<string, number>)[t] = rows.length;
    }
    const users = (await c.query("select id, created_at from auth.users")).rows;
    fs.writeFileSync(path.join(out, "auth_users_ids.json"), JSON.stringify(users), { mode: 0o600 });
    (manifest.tables as Record<string, number>)["auth.users (ids only)"] = users.length;
    await c.query("rollback");
  } finally { await c.end().catch(() => undefined); }
  fs.writeFileSync(path.join(out, "_manifest.json"), JSON.stringify(manifest, null, 1), { mode: 0o600 });
  const t = manifest.tables as Record<string, number>;
  console.log(`Backup written to ${out}`);
  console.log(`${Object.keys(t).length} tables, ${Object.values(t).reduce((a, b) => a + b, 0)} rows in all. Tables with data:`);
  for (const [k, v] of Object.entries(t).filter(([, v]) => v > 0)) console.log(`  ${k}: ${v}`);
})().catch((e) => { console.error(String(e.message || e).replace(/postgres(ql)?:\/\/\S+/g, "<url>")); process.exit(1); });
