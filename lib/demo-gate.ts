import "server-only";
import { cookies } from "next/headers";
import { hmac, safeEqual } from "./crypto";
import { pgEnabled } from "./pg/db";
import { RuleError } from "./rules";
import { appSecret } from "./session";
import { addAttempt, clearAttempts, recentAttempts } from "./credentials";

/**
 * The ready-made demo accounts let someone try every side without registering. On the live site that must not be open to anyone who finds the page, so they
 * sit behind an access code: DEMO_ACCESS_CODE in the hosting settings (6 characters or more; JUDGE_CODE, its earlier name, still works). The admin passcode
 * opens them too, so they are never locked out. With neither set, demo access on the live site is off. On a laptop and in the tests (demo store, no code) they stay open.
 */
export const DEMO_COOKIE = "sap_demo";
const access = () => (process.env.DEMO_ACCESS_CODE || process.env.JUDGE_CODE || "").trim();
const admin = () => (process.env.ADMIN_PASSCODE ?? "").trim();
const codes = () => [access().length >= 6 ? access() : "", admin().length >= 8 ? admin() : ""].filter(Boolean);
export const demoModeOn = () => !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
export const demoLocked = () => pgEnabled() || access() !== "";
const proof = () => hmac(appSecret(), `demo:${codes().join("\n")}`); // changing either code closes every browser that was let in

/** May this browser use the demo accounts? */
export async function demoOpen(): Promise<boolean> {
  if (!demoModeOn()) return false;
  if (!demoLocked()) return true;
  const given = (await cookies()).get(DEMO_COOKIE)?.value;
  return codes().length > 0 && !!given && safeEqual(given, proof());
}

export async function requireDemoAccess() {
  if (!(await demoOpen())) throw new RuleError("demo_code", "Enter the access code to use the demo account.", 401);
}

export async function openDemo(given: unknown, who: string) {
  if (!demoModeOn()) throw new RuleError("forbidden", "Demo sign-in is disabled.", 403, undefined, "forbidden_demo_sign_disabled");
  if (!codes().length) throw new RuleError("demo_off", "Demo access is switched off on this site.", 403);
  const key = `demo:${who}`;
  if ((await recentAttempts(key, 15 * 60_000)) >= 8) throw new RuleError("too_many_attempts", "Too many wrong attempts. Wait 15 minutes and try again.", 429);
  const typed = typeof given === "string" ? given.trim() : "";
  if (!typed || !codes().some((c) => safeEqual(hmac("demo-code", typed), hmac("demo-code", c)))) { await addAttempt(key); throw new RuleError("demo_code_wrong", "That code is not right.", 401); }
  await clearAttempts(key);
  (await cookies()).set(DEMO_COOKIE, proof(), { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 });
}
