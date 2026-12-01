import "server-only";
import { RuleError } from "./rules";
import { readDb, transaction } from "./store";
import { write } from "./services";
import { audit } from "./core";
import { hmac } from "./crypto";
import { normalizePhone } from "./phone";
import { HOME, SELF_ROLES, findAccount, homeFor, registerAccount, type SelfRole } from "./auth";
import { checkNewPassword, dummyHash, hashPassword, verifyPassword } from "./passwords";
import { addAttempt, clearAttempts, getCredential, recentAttempts, setCredential } from "./credentials";
import type { Profile } from "./types";

/** Sign-up and sign-in with a mobile number and a password. One number has at most one account on each side (customer, restaurant, charity). */
export const LIMITS = { windowMs: 15 * 60_000, perNumber: 5, perAddress: 30, signupsPerAddress: 30 };

const side = (role: unknown): SelfRole => {
  if (role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
  if (!SELF_ROLES.includes(role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
  return role as SelfRole;
};
const mobile = (raw: unknown): string => {
  const phone = String(raw ?? "").trim();
  if (!/^\+?\d[\d\s-]{8,16}$/.test(phone) || normalizePhone(phone).length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
  return phone;
};
const tooMany = () => new RuleError("too_many_attempts", "Too many wrong attempts. Wait 15 minutes and try again.", 429);
const wrong = () => new RuleError("wrong_credentials", "Wrong mobile number or password.", 401);

/** Who is asking, without keeping the address itself: a keyed hash of the first forwarded address. */
export function clientKey(headers: Headers): string {
  const ip = (headers.get("x-forwarded-for") || headers.get("x-real-ip") || "unknown").split(",")[0].trim();
  return hmac("client-address", ip).slice(0, 32);
}

export async function signInWithPassword(i: { phone: unknown; password: unknown; role: unknown; who: string }): Promise<{ profile: Profile; home: string }> {
  const role = side(i.role), phone = mobile(i.phone), password = typeof i.password === "string" ? i.password : "";
  if (!password) throw new RuleError("password_missing", "Enter your password.", 400);
  const numberKey = `pw:${role}:${normalizePhone(phone)}`, addressKey = `pwip:${i.who}`;
  if ((await recentAttempts(numberKey, LIMITS.windowMs)) >= LIMITS.perNumber || (await recentAttempts(addressKey, LIMITS.windowMs)) >= LIMITS.perAddress) throw tooMany();
  const account = await findAccount({ role, phone });
  const credential = account ? await getCredential(account.id) : null;
  const right = await verifyPassword(password.slice(0, 200), credential?.hash ?? (await dummyHash()));
  const profile = account && credential && right ? (await readDb()).profiles.find((p) => p.id === account.id && !p.deletedAt) : undefined;
  if (!profile) { await addAttempt(numberKey); await addAttempt(addressKey); throw wrong(); } // (one message for both, so nobody learns which numbers have accounts here)
  await clearAttempts(numberKey);
  await write((tx) => audit(tx, profile.id, "sign_in", "profile", profile.id, "password"));
  return { profile, home: homeFor(await readDb(), profile) };
}

export async function registerWithPassword(i: { name?: unknown; phone: unknown; password: unknown; role: unknown; who: string }): Promise<{ profile: Profile; home: string }> {
  const role = side(i.role), phone = mobile(i.phone), password = checkNewPassword(i.password, phone);
  const addressKey = `signup:${i.who}`;
  if ((await recentAttempts(addressKey, 60 * 60_000)) >= LIMITS.signupsPerAddress) throw tooMany();
  const hash = await hashPassword(password);
  const { profile } = await registerAccount({ name: typeof i.name === "string" ? i.name : "", phone, role });
  try { await setCredential(profile.id, hash); }
  catch (e) { await transaction((tx) => { tx.db.profiles = tx.db.profiles.filter((p) => p.id !== profile.id); }); throw e; } // never leave an account nobody can sign in to
  await addAttempt(addressKey);
  return { profile, home: homeFor(await readDb(), profile) ?? HOME[role] };
}

/** The current password, checked and rate limited: asked before anything sensitive on "My account". */
export async function confirmPassword(userId: string, password: unknown) {
  const key = `confirm:${userId}`;
  if ((await recentAttempts(key, LIMITS.windowMs)) >= LIMITS.perNumber) throw tooMany();
  const credential = await getCredential(userId);
  if (!credential || typeof password !== "string" || !(await verifyPassword(password.slice(0, 200), credential.hash))) { await addAttempt(key); throw new RuleError("password_wrong", "Your current password is not right.", 401); }
  await clearAttempts(key);
}
