import "server-only";
import { cookies } from "next/headers";
import { RuleError } from "./rules";
import { googleConfigured, seal, unseal } from "./google";

/**
 * The ready-made demo accounts (customer, restaurant, charity) let someone try every side with one click, without registering. They hold only made-up data,
 * cannot be renamed or closed, and cannot move the clock. The admin is NOT one of them: it always needs the admin passcode (lib/admin-lock.ts).
 * Optional: to limit them to certain people, set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and DEMO_GOOGLE_EMAILS (addresses separated by commas);
 * they then open only after signing in with Google as one of those addresses.
 */
export const DEMO_COOKIE = "sap_demo";
export const DEMO_HOURS = 12;
export const demoModeOn = () => !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
const approved = () => (process.env.DEMO_GOOGLE_EMAILS ?? "").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
/** Google protects the demo accounts. */
export const demoByGoogle = () => googleConfigured() && approved().length > 0;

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
  return !demoByGoogle() || (await demoGoogleEmail()) !== null;
}

export async function requireDemoAccess() {
  if (!(await demoOpen())) throw new RuleError("demo_google", "Sign in with an approved Google account to use the demo account.", 401);
}
