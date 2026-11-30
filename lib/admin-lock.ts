import "server-only";
import { hmac, safeEqual } from "./crypto";
import { pgEnabled } from "./pg/db";
import { rateLimit } from "./ratelimit";
import { RuleError } from "./rules";

/**
 * The admin account has no phone sign-up: it is opened from the demo accounts. On a real database (the live site) that would let anybody who finds the sign-in page
 * run the platform, so there the admin needs a passcode (ADMIN_PASSCODE, set in the hosting settings, at least 8 characters). With none set, admin sign-in is off.
 * On the demo store (a laptop, tests, a preview behind its own login) it stays open, unless ADMIN_PASSCODE is set there too.
 * The proof is kept in its own signed cookie tied to the passcode, so changing the passcode signs every admin out, and an older admin session stops working.
 */
export const ADMIN_COOKIE = "sap_admin";
export const ADMIN_PASSCODE_MIN = 8;

const passcode = () => (process.env.ADMIN_PASSCODE ?? "").trim();
export const adminLocked = () => pgEnabled() || passcode() !== "";
export const adminProof = (secret: string, userId: string) => hmac(secret, `admin:${userId}:${passcode()}`);
export const adminProofOk = (secret: string, userId: string, cookie: string | undefined) => passcode().length >= ADMIN_PASSCODE_MIN && !!cookie && safeEqual(cookie, adminProof(secret, userId));

/** Throws unless this is the admin passcode. `who` keys the limit on guesses. */
export function checkAdminPasscode(given: unknown, who: string) {
  if (passcode().length < ADMIN_PASSCODE_MIN) throw new RuleError("admin_off", "Admin sign-in is switched off on this site. Set an ADMIN_PASSCODE of at least 8 characters in the hosting settings.", 403);
  const g = typeof given === "string" ? given.trim() : "";
  if (!g) throw new RuleError("admin_passcode", "Enter the admin passcode.", 401);
  rateLimit(`admin-pass:${who}`, 6, 10 * 60_000);
  if (!safeEqual(hmac("admin-passcode", g), hmac("admin-passcode", passcode()))) throw new RuleError("admin_passcode_wrong", "Wrong admin passcode.", 401);
}
