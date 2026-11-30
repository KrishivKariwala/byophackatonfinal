import "server-only";
import { withTx } from "./db";
import type { Challenge, OtpStore } from "../otp";

/** The sign-in code store on Postgres (table otp_challenges, supabase/migrations/0015). Expiry and age are worked out by the database's own clock. */
const map = (r: Record<string, unknown>): Challenge => ({
  id: String(r.id), phone: String(r.phone), codeHash: String(r.code_hash), attempts: Number(r.attempts), maxAttempts: Number(r.max_attempts),
  expired: !!r.expired, ageSec: Number(r.age_s), consumed: !!r.consumed_at,
});
const COLS = "id, phone, code_hash, attempts, max_attempts, consumed_at, (expires_at <= now()) as expired, extract(epoch from (now() - created_at)) as age_s";

export const pgOtpStore: OtpStore = {
  latest: (phone) => withTx(null, async (c) => { const r = await c.query(`select ${COLS} from otp_challenges where phone = $1 order by created_at desc limit 1`, [phone]); return r.rows[0] ? map(r.rows[0]) : null; }, { write: false }),
  countSince: (by, seconds) => withTx(null, async (c) => {
    const r = by.phone !== undefined
      ? await c.query("select count(*)::int n from otp_challenges where phone = $1 and created_at > now() - make_interval(secs => $2)", [by.phone, seconds])
      : await c.query("select count(*)::int n from otp_challenges where ip_hash = $1 and created_at > now() - make_interval(secs => $2)", [by.ipHash, seconds]);
    return Number(r.rows[0].n);
  }, { write: false }),
  insert: (c0) => withTx(null, async (c) => {
    await c.query("delete from otp_challenges where created_at < now() - interval '1 day'");
    await c.query("update otp_challenges set consumed_at = now() where phone = $1 and consumed_at is null", [c0.phone]); // a new code replaces the old one
    await c.query("insert into otp_challenges (phone, purpose, role, code_hash, expires_at, max_attempts, ip_hash) values ($1, $2, $3, $4, now() + make_interval(secs => $5), $6, $7)", [c0.phone, c0.purpose, c0.role ?? null, c0.codeHash, c0.ttlSec, c0.maxAttempts, c0.ipHash ?? null]);
  }),
  bumpAttempts: (id) => withTx(null, async (c) => Number((await c.query("update otp_challenges set attempts = attempts + 1 where id = $1 returning attempts", [id])).rows[0]?.attempts ?? 0)),
  consume: (id) => withTx(null, async (c) => (await c.query("update otp_challenges set consumed_at = now() where id = $1 and consumed_at is null returning id", [id])).rowCount === 1),
};
