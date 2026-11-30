import "server-only";
import crypto from "node:crypto";
import { RuleError } from "./rules";
import { hmac, safeEqual } from "./crypto";
import { pgEnabled } from "./pg/db";
import { rateLimit } from "./ratelimit";
import { sendSms, smsConfigured, SmsError } from "./sms";
import { normalizePhone, toE164 } from "./phone";
import { appSecret } from "./session";
import { pgOtpStore } from "./pg/otp";

/**
 * Sign-in codes (one-time passwords) the way a real app does them.
 *
 *  - A code is 6 random digits (crypto, never Math.random). We send it by text and keep only a keyed hash (HMAC with the app secret), never the code.
 *  - It works ONCE, for OTP_TTL_SECONDS (default 5 minutes), with at most 5 guesses; a new code replaces the old one.
 *  - A new code can be asked for every OTP_RESEND_SECONDS (default 30 s), at most 5 per number and 20 per network address per hour: this is what stops one person
 *    from making us send (and pay for) thousands of texts.
 *  - The text carries the code in the "@domain #123456" form Android uses to fill it in by itself.
 *  - Real codes need SMS_SIGNIN=on AND an SMS provider (lib/sms.ts).
 *  - Without both there is no way to send a code, so the app runs in DEMO mode: the code is the fixed 123456, shown on screen, nothing is stored.
 *    That is only allowed while DATA_MODE is unset or "demo"; with DATA_MODE=production and no SMS provider, sign-in by text is refused instead of faking it.
 *    Set OTP_ALLOW_DEMO_CODE=1 to keep 123456 working even with a provider (for a stage demo with a real number list; do not use for real customers).
 */
export type OtpPurpose = "signin" | "register";
export interface Challenge { id: string; phone: string; codeHash: string; attempts: number; maxAttempts: number; expired: boolean; ageSec: number; consumed: boolean }
export interface OtpStore {
  latest(phone: string): Promise<Challenge | null>;
  countSince(by: { phone: string } | { ipHash: string; phone?: undefined }, seconds: number): Promise<number>;
  insert(c: { phone: string; purpose: OtpPurpose; role?: string; codeHash: string; ttlSec: number; maxAttempts: number; ipHash?: string }): Promise<void>;
  bumpAttempts(id: string): Promise<number>;
  consume(id: string): Promise<boolean>;
}

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
export const OTP = {
  ttlSec: () => num(process.env.OTP_TTL_SECONDS, 300),
  cooldownSec: () => num(process.env.OTP_RESEND_SECONDS, 30),
  maxAttempts: () => num(process.env.OTP_MAX_ATTEMPTS, 5),
  perPhoneHour: () => num(process.env.OTP_MAX_PER_PHONE_HOUR, 5),
  perIpHour: () => num(process.env.OTP_MAX_PER_IP_HOUR, 20),
  demoCode: "123456",
};

/** "real" when a code is sent by text; "demo" when it is the fixed demo code; "off" when text sign-in is not possible at all. */
export function otpMode(): "real" | "demo" | "off" {
  // texting costs money, so it is switched on deliberately: provider settings alone (left over in a host's settings, say) do not turn it on
  if (smsConfigured() && process.env.SMS_SIGNIN === "on") return "real";
  const demo = !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
  return demo ? "demo" : "off";
}
const demoCodeWorks = () => otpMode() === "demo" || process.env.OTP_ALLOW_DEMO_CODE === "1";

// ---- stores: Postgres (the live site) or memory (the demo store and tests; one server, so memory is enough)
type Mem = { id: string; phone: string; codeHash: string; attempts: number; maxAttempts: number; createdAt: number; expiresAt: number; consumedAt?: number; ipHash?: string };
const mem = () => ((globalThis as unknown as { __sapOtp?: Mem[] }).__sapOtp ??= []);
export const memoryOtpStore: OtpStore = {
  async latest(phone) { const c = [...mem()].reverse().find((x) => x.phone === phone); return c ? { id: c.id, phone: c.phone, codeHash: c.codeHash, attempts: c.attempts, maxAttempts: c.maxAttempts, expired: c.expiresAt <= Date.now(), ageSec: (Date.now() - c.createdAt) / 1000, consumed: !!c.consumedAt } : null; },
  async countSince(by, seconds) { const since = Date.now() - seconds * 1000; return mem().filter((x) => x.createdAt > since && (by.phone !== undefined ? x.phone === by.phone : x.ipHash === by.ipHash)).length; },
  async insert(c) { const m = mem(); for (const x of m) if (x.phone === c.phone && !x.consumedAt) x.consumedAt = Date.now(); m.push({ id: crypto.randomUUID(), phone: c.phone, codeHash: c.codeHash, attempts: 0, maxAttempts: c.maxAttempts, createdAt: Date.now(), expiresAt: Date.now() + c.ttlSec * 1000, ipHash: c.ipHash }); if (m.length > 5000) m.splice(0, m.length - 5000); },
  async bumpAttempts(id) { const c = mem().find((x) => x.id === id); if (!c) return 0; return ++c.attempts; },
  async consume(id) { const c = mem().find((x) => x.id === id); if (!c || c.consumedAt) return false; c.consumedAt = Date.now(); return true; },
};
const store = (): OtpStore => (pgEnabled() ? pgOtpStore : memoryOtpStore);
export const resetOtpMemory = () => { mem().length = 0; };

const codeHash = (phone: string, code: string) => hmac(appSecret(), `otp:${phone}:${code}`);
/** Who is asking, without keeping the address itself: a keyed hash of the first forwarded address. */
export function clientKey(headers: Headers): string {
  const ip = (headers.get("x-forwarded-for") || headers.get("x-real-ip") || "unknown").split(",")[0].trim();
  return hmac(appSecret(), `ip:${ip}`).slice(0, 32);
}

export interface SendResult { phone: string; mode: "real" | "demo"; expiresInSeconds: number; resendAfterSeconds: number }

/** Sends a code. Throws RuleError: phone_invalid, sms_off, otp_too_soon {seconds}, otp_limit, sms_failed. The caller has already checked the account rules (so no text is wasted on an impossible sign-in). */
export async function sendOtp(i: { phone: string; purpose: OtpPurpose; role?: string; ipHash?: string }): Promise<SendResult> {
  const phone = toE164(i.phone);
  if (!phone) throw new RuleError("phone_invalid", "Enter a valid mobile number.");
  const mode = otpMode();
  if (mode === "off") throw new RuleError("sms_off", "Sign-in by text message is not available right now.", 503);
  if (mode === "demo") return { phone, mode: "demo", expiresInSeconds: 0, resendAfterSeconds: 0 };
  const st = store();
  const last = await st.latest(phone);
  const wait = last ? Math.ceil(OTP.cooldownSec() - last.ageSec) : 0;
  if (wait > 0) throw new RuleError("otp_too_soon", `Please wait ${wait} seconds before asking for another code.`, 429, { seconds: wait });
  if ((await st.countSince({ phone }, 3600)) >= OTP.perPhoneHour()) throw new RuleError("otp_limit", "Too many codes were asked for this number. Try again in an hour.", 429);
  if (i.ipHash && (await st.countSince({ ipHash: i.ipHash }, 3600)) >= OTP.perIpHour()) throw new RuleError("otp_limit", "Too many codes were asked for this number. Try again in an hour.", 429);
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await st.insert({ phone, purpose: i.purpose, role: i.role, codeHash: codeHash(phone, code), ttlSec: OTP.ttlSec(), maxAttempts: OTP.maxAttempts(), ipHash: i.ipHash });
  const host = (process.env.SITE_HOST || process.env.NEXT_PUBLIC_SITE_HOST || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const text = `${code} is your Save a Plate code. It works for ${Math.round(OTP.ttlSec() / 60)} minutes. Never share it with anyone.${host ? ` @${host} #${code}` : ""}`;
  try { await sendSms(phone, text, { otp: code }); }
  catch (e) { console.error("sign-in code could not be sent:", e instanceof SmsError ? `${e.provider} ${e.status ?? ""} ${e.message}` : e); throw new RuleError("sms_failed", "We could not send the text message. Check the number and try again.", 502); }
  return { phone, mode: "real", expiresInSeconds: OTP.ttlSec(), resendAfterSeconds: OTP.cooldownSec() };
}

/** Checks a code. Throws RuleError: phone_invalid, otp_missing, otp_expired, otp_wrong {left}, otp_locked. On success the code is used up. */
export async function verifyOtp(rawPhone: string, rawCode: string): Promise<{ phone: string }> {
  const phone = toE164(rawPhone);
  if (!phone) throw new RuleError("phone_invalid", "Enter a valid mobile number.");
  const code = String(rawCode ?? "").replace(/\D/g, "");
  const mode = otpMode();
  if (mode === "off") throw new RuleError("sms_off", "Sign-in by text message is not available right now.", 503);
  if (code.length !== 6) throw new RuleError("otp_wrong", "That code is not right.", 400, { left: 0 }, "otp_format");
  if (demoCodeWorks()) {
    rateLimit(`otp:${normalizePhone(phone)}`, 8, 10 * 60_000); // guessing the fixed code is limited too
    if (code === OTP.demoCode) return { phone };
    if (mode === "demo") throw new RuleError("otp_wrong", "Wrong OTP. In demo mode the code is 123456.", 400, { left: 0 }, "otp_wrong_demo");
  }
  const st = store();
  const c = await st.latest(phone);
  if (!c || c.consumed) throw new RuleError("otp_missing", "Ask for a code first.", 400);
  if (c.expired) throw new RuleError("otp_expired", "That code has expired. Ask for a new one.", 400);
  if (c.attempts >= c.maxAttempts) throw new RuleError("otp_locked", "Too many wrong tries. Ask for a new code.", 429);
  if (!safeEqual(c.codeHash, codeHash(phone, code))) {
    const used = await st.bumpAttempts(c.id), left = Math.max(0, c.maxAttempts - used);
    if (left === 0) throw new RuleError("otp_locked", "Too many wrong tries. Ask for a new code.", 429);
    throw new RuleError("otp_wrong", `Wrong OTP. ${left} ${left === 1 ? "try" : "tries"} left.`, 400, { left });
  }
  if (!(await st.consume(c.id))) throw new RuleError("otp_missing", "Ask for a code first.", 400); // (used by someone else a moment ago)
  return { phone };
}
