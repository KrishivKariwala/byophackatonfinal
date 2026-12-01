import "server-only";
import { pgEnabled, withTx } from "./pg/db";
import { readDb, transaction } from "./store";

/**
 * Where password hashes, ended sessions and failed sign-in attempts are kept. They are deliberately NOT part of the data the screens are built from:
 * on the database store they live in their own tables (migration 0022) that only the server can read, and they are asked for one small query at a time,
 * so every serverless instance sees the same answer. On the demo store (a laptop, the tests) they sit in the JSON file; attempts stay in memory.
 */
export interface Credential { hash: string; changedAt: number }

const sql = <T>(text: string, args: unknown[]) => withTx(null, async (c) => (await c.query(text, args)).rows as T[], { write: false });

export async function getCredential(userId: string): Promise<Credential | null> {
  if (!pgEnabled()) return (await readDb()).credentials?.[userId] ?? null;
  const [r] = await sql<{ password_hash: string; changed_at: Date }>("select password_hash, changed_at from credentials where user_id = $1", [userId]);
  return r ? { hash: r.password_hash, changedAt: r.changed_at.getTime() } : null;
}

export async function setCredential(userId: string, hash: string, atMs = Date.now()) {
  if (!pgEnabled()) return transaction((tx) => { (tx.db.credentials ??= {})[userId] = { hash, changedAt: atMs }; });
  await sql("insert into credentials (user_id, password_hash, changed_at) values ($1, $2, $3) on conflict (user_id) do update set password_hash = excluded.password_hash, changed_at = excluded.changed_at", [userId, hash, new Date(atMs)]);
}

export async function deleteCredential(userId: string) {
  if (!pgEnabled()) return transaction((tx) => { delete tx.db.credentials?.[userId]; });
  await sql("delete from credentials where user_id = $1", [userId]);
}

/** Is this session over? Yes if it was signed out, or if the password was changed after it began. */
export async function sessionEnded(userId: string, sessionId: string, issuedAt: number): Promise<boolean> {
  if (!pgEnabled()) {
    const db = await readDb();
    return !!db.revokedSessions?.[sessionId] || issuedAt < (db.credentials?.[userId]?.changedAt ?? 0);
  }
  const [r] = await sql<{ ended: boolean }>(
    "select exists (select 1 from revoked_sessions where session_id = $1) or exists (select 1 from credentials where user_id = $2 and changed_at > $3) as ended", [sessionId, userId, new Date(issuedAt)]);
  return r.ended;
}

export async function endSession(sessionId: string, expiresAt: number) {
  if (!pgEnabled()) return transaction((tx) => {
    const m = (tx.db.revokedSessions ??= {});
    for (const [k, until] of Object.entries(m)) if (until < Date.now()) delete m[k];
    m[sessionId] = expiresAt;
  });
  await sql("insert into revoked_sessions (session_id, expires_at) values ($1, $2) on conflict (session_id) do nothing", [sessionId, new Date(expiresAt)]);
  await sql("delete from revoked_sessions where expires_at < now()", []);
}

// ---------------------------------------------------------------- failed attempts (passwords, demo access code)
const memory = () => ((globalThis as unknown as { __sapAttempts?: Map<string, number[]> }).__sapAttempts ??= new Map<string, number[]>());
export const resetAttempts = () => memory().clear();

export async function recentAttempts(key: string, windowMs: number): Promise<number> {
  const since = Date.now() - windowMs;
  if (!pgEnabled()) return (memory().get(key) ?? []).filter((t) => t > since).length;
  const [r] = await sql<{ n: number }>("select count(*)::int as n from auth_attempts where key = $1 and at > $2", [key, new Date(since)]);
  return r.n;
}

export async function addAttempt(key: string) {
  if (!pgEnabled()) { memory().set(key, [...(memory().get(key) ?? []), Date.now()].slice(-100)); return; }
  await sql("insert into auth_attempts (key, at) values ($1, now())", [key]);
  await sql("delete from auth_attempts where at < now() - interval '1 day'", []);
}

export async function clearAttempts(key: string) {
  if (!pgEnabled()) { memory().delete(key); return; }
  await sql("delete from auth_attempts where key = $1", [key]);
}
