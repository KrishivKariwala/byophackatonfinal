import "server-only";
import { cookies } from "next/headers";
import { hmac, safeEqual } from "./crypto";
import { pgEnabled } from "./pg/db";
import { RuleError } from "./rules";
import { appSecret } from "./session";
import { addAttempt, clearAttempts, recentAttempts } from "./credentials";
import { googleConfigured, seal, unseal } from "./google";

/**
 * The ready-made demo accounts let someone try every side without registering. On the live site they are not open to whoever finds the page:
 *   - With Google set up (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET) AND a list of approved addresses (DEMO_GOOGLE_EMAILS, separated by commas), they open only
 *     after signing in with Google as one of those addresses. No shared secret then works.
 *   - Otherwise they sit behind an access code: DEMO_ACCESS_CODE (6 characters or more; JUDGE_CODE, its earlier name, still works), or the admin passcode.
 * With neither, demo access on the live site is off. On a laptop and in the tests (demo store, nothing set) they stay open.
 */
export const DEMO_COOKIE = "sap_demo";
const access = () => (process.env.DEMO_ACCESS_CODE || process.env.JUDGE_CODE || "").trim();
const admin = () => (process.env.ADMIN_PASSCODE ?? "").trim();
const codes = () => [access().length >= 6 ? access() : "", admin().length >= 8 ? admin() : ""].filter(Boolean);
export const demoModeOn = () => !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
const approved = () => (process.env.DEMO_GOOGLE_EMAILS ?? "").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
/** Google protects the demo accounts (and the access code is switched off). */
export const demoByGoogle = () => googleConfigured() && approved().length > 0;
export const demoLocked = () => pgEnabled() || access() !== "" || demoByGoogle();
const proof = () => hmac(appSecret(), `demo:${codes().join("\n")}`); // changing either code closes every browser that was let in
export const DEMO_HOURS = 12;

/** The approved Google address that opened the demo accounts in this browser, if any. Taking an address off the list closes it at once. */
export async function demoGoogleEmail(): Promise<string | null> {
  const open = unseal<{ demoEmail?: string }>((await cookies()).get(DEMO_COOKIE)?.value);
  return open?.demoEmail && approved().includes(open.demoEmail) ? open.demoEmail : null;
}
/** The cookie that opens the demo accounts for an address Google has verified, or null when the address is not on the list. */
export function demoGooglePass(email: string): string | null {
  const e = email.trim().toLowerCase();
  return demoByGoogle() && approved().includes(e) ? seal({ demoEmail: e }, DEMO_HOURS * 3600) : null;
}

/** May this browser use the demo accounts? */
export async function demoOpen(): Promise<boolean> {
  if (!demoModeOn()) return false;
  if (!demoLocked()) return true;
  if (demoByGoogle()) return (await demoGoogleEmail()) !== null;
  const given = (await cookies()).get(DEMO_COOKIE)?.value;
  return codes().length > 0 && !!given && safeEqual(given, proof());
}

export async function requireDemoAccess() {
  if (await demoOpen()) return;
  if (demoByGoogle()) throw new RuleError("demo_google", "Sign in with an approved Google account to use the demo account.", 401);
  throw new RuleError("demo_code", "Enter the access code to use the demo account.", 401);
}

export async function openDemo(given: unknown, who: string) {
  if (!demoModeOn()) throw new RuleError("forbidden", "Demo sign-in is disabled.", 403, undefined, "forbidden_demo_sign_disabled");
  if (demoByGoogle()) throw new RuleError("demo_google", "Sign in with an approved Google account to use the demo account.", 401); // no shared code once Google protects it
  if (!codes().length) throw new RuleError("demo_off", "Demo access is switched off on this site.", 403);
  const key = `demo:${who}`;
  if ((await recentAttempts(key, 15 * 60_000)) >= 8) throw new RuleError("too_many_attempts", "Too many wrong attempts. Wait 15 minutes and try again.", 429);
  const typed = typeof given === "string" ? given.trim() : "";
  if (!typed || !codes().some((c) => safeEqual(hmac("demo-code", typed), hmac("demo-code", c)))) { await addAttempt(key); throw new RuleError("demo_code_wrong", "That code is not right.", 401); }
  await clearAttempts(key);
  (await cookies()).set(DEMO_COOKIE, proof(), { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 });
}
