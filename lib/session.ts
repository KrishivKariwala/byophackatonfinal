import "server-only";
import { cookies } from "next/headers";
import { hmac, safeEqual } from "./crypto";
import { readDb, transaction } from "./store";
import { pgEnabled } from "./pg/db";
import { ADMIN_COOKIE, adminLocked, adminProof, adminProofOk } from "./admin-lock";
import type { Profile } from "./types";

export const SESSION_COOKIE = "sap_session";
/** Test deployments only (see getActor): the account made at sign-up, kept in a signed cookie so every serverless instance can recognise it. */
export const PROFILE_COOKIE = "sap_profile";

let warned = false;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (s) return s;
  // A real deployment must set SESSION_SECRET. The fictional demo (DATA_MODE unset or "demo") runs without one, using a public
  // fallback: anyone can already pick any demo persona on /signin, so nothing private is exposed. A warning is logged once.
  const demo = !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
  if (process.env.NODE_ENV === "production" && !demo) throw new Error("SESSION_SECRET must be set in production");
  if (process.env.NODE_ENV === "production" && !warned) { warned = true; console.warn("SESSION_SECRET is not set: using the public demo fallback. Set it in your hosting settings."); }
  return "dev-only-insecure-secret";
}

/** The secret the app signs and hashes with (sessions, sign-in codes). */
export const appSecret = () => secret();

export function signSession(userId: string) {
  return `${userId}.${hmac(secret(), userId)}`;
}

export function verifySession(value: string | undefined): string | null {
  if (!value) return null;
  const i = value.lastIndexOf(".");
  if (i <= 0) return null;
  const uid = value.slice(0, i);
  const sig = value.slice(i + 1);
  return safeEqual(sig, hmac(secret(), uid)) ? uid : null;
}

/**
 * Resolves the acting user from the signed cookie. Roles always come from the server-side profile.
 *
 * Test deployments (Vercel, demo store) run many separate server instances, and each keeps its own private copy of the demo data, so an account created on one instance
 * is unknown to the next. To keep a newly registered person signed in there, the sign-up also stores the new profile in a second signed cookie, and an instance that does not
 * know the account yet adds it from that cookie. The live site uses the database (everyone sees the same data), so none of this applies there.
 */
export async function getActor(): Promise<Profile | null> {
  const jar = await cookies();
  const uid = verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  const found = (await readDb()).profiles.find((p) => p.id === uid);
  if (found?.deletedAt) return null; // a closed account stays closed, whatever cookie a browser still holds
  // where the admin account is locked, an admin session also needs the proof that the passcode was given (see lib/admin-lock.ts)
  if (found?.role === "admin" && adminLocked() && !adminProofOk(secret(), found.id, jar.get(ADMIN_COOKIE)?.value)) return null;
  if (found || !process.env.VERCEL || pgEnabled()) return found ?? null;
  const raw = jar.get(PROFILE_COOKIE)?.value, i = raw ? raw.lastIndexOf(".") : -1;
  if (!raw || i <= 0 || !safeEqual(raw.slice(i + 1), hmac(secret(), raw.slice(0, i)))) return null;
  try {
    const p = JSON.parse(Buffer.from(raw.slice(0, i), "base64url").toString("utf8")) as Profile;
    if (p.id !== uid || !["customer", "vendor", "ngo"].includes(p.role)) return null;
    await transaction((tx) => { if (!tx.db.profiles.some((x) => x.id === p.id)) tx.db.profiles.push(p); });
    return p;
  } catch { return null; }
}

export async function setSession(userId: string, newProfile?: Profile) {
  const jar = await cookies();
  const opts = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 14 };
  jar.set(SESSION_COOKIE, signSession(userId), opts);
  if (newProfile && process.env.VERCEL && !pgEnabled() && newProfile.role !== "admin") {
    const body = Buffer.from(JSON.stringify({ id: newProfile.id, name: newProfile.name, phone: newProfile.phone, role: newProfile.role, createdAt: newProfile.createdAt, demo: true })).toString("base64url");
    jar.set(PROFILE_COOKIE, `${body}.${hmac(secret(), body)}`, opts);
  }
}

/** Called only after the admin passcode was checked. */
export async function setAdminProof(userId: string) {
  (await cookies()).set(ADMIN_COOKIE, adminProof(secret(), userId), { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 12 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(PROFILE_COOKIE);
  jar.delete(ADMIN_COOKIE);
}
