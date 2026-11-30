import "server-only";
import { withTx } from "./db";

/** Cheap account lookups on Postgres for the sign-in screens (one small query, not the whole snapshot). */
export interface AccountRef { id: string; role: string; name: string; email?: string }
const row = (r: Record<string, unknown> | undefined): AccountRef | null => (r ? { id: String(r.id), role: String(r.role), name: String(r.name), email: r.email ? String(r.email) : undefined } : null);

export const pgAccountByPhone = (key: string, role: string) => withTx(null, async (c) => row((await c.query("select id, role, name, email from profiles where right(regexp_replace(coalesce(phone, ''), '\\D', '', 'g'), 10) = $1 and role::text = $2 limit 1", [key, role])).rows[0]), { write: false });
export const pgAccountByGoogle = (sub: string, role: string) => withTx(null, async (c) => row((await c.query("select id, role, name, email from profiles where google_sub = $1 and role::text = $2 limit 1", [sub, role])).rows[0]), { write: false });
export const pgAccountByEmail = (email: string, role: string) => withTx(null, async (c) => row((await c.query("select id, role, name, email from profiles where lower(email) = lower($1) and role::text = $2 limit 1", [email, role])).rows[0]), { write: false });
