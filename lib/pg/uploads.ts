import "server-only";
import { withTx } from "./db";

/** Uploaded files on Postgres (table `uploads`, migration 0018). One small query each: never part of the whole-database snapshot. */
export const pgInsertUpload = (u: { name: string; userId: string; type: string; data: Buffer }) =>
  withTx(null, async (c) => { await c.query("insert into uploads (name, user_id, content_type, data, size_bytes) values ($1, $2, $3, $4, $5)", [u.name, u.userId, u.type, u.data, u.data.length]); });

/** bytes already stored, by this person and by everybody */
export const pgUploadUsage = (userId: string) =>
  withTx(null, async (c) => {
    const r = (await c.query("select coalesce(sum(size_bytes) filter (where user_id = $1), 0) as mine, coalesce(sum(size_bytes), 0) as total from uploads", [userId])).rows[0];
    return { mine: Number(r.mine), total: Number(r.total) };
  }, { write: false });

export const pgReadUpload = (name: string) =>
  withTx(null, async (c) => {
    const r = (await c.query("select content_type, data from uploads where name = $1", [name])).rows[0];
    return r ? { data: r.data as Buffer, type: String(r.content_type) } : null;
  }, { write: false });

export const pgExistingUploads = (names: string[]) =>
  withTx(null, async (c) => (await c.query("select name from uploads where name = any($1)", [names])).rows.map((r) => String(r.name)), { write: false });

export const pgDeleteUploads = (names: string[]) =>
  withTx(null, async (c) => { await c.query("delete from uploads where name = any($1)", [names]); });
