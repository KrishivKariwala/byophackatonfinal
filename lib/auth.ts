import "server-only";
import { pgEnabled } from "./pg/db";
import { toUuid } from "./pg/uuid";
import { RuleError } from "./rules";
import { newId } from "./crypto";
import { normalizePhone } from "./phone";
import { write } from "./services";
import { audit, iso } from "./core";
import type { DB, Profile, Role } from "./types";
import { resolveOrg } from "./p2/org";
import { readDb } from "./store";
import { pgAccountByEmail, pgAccountByGoogle, pgAccountByPhone, type AccountRef } from "./pg/accounts";
import { otpMode } from "./otp";
import { RESTAURANT_THEME, kitchenEnabled, restaurantOf, testVersion } from "./kitchen-themes";

/**
 * Demo sign-in helpers. The one-time code is simulated (123456); a real SMS provider replaces only the code check in
 * app/api/auth/signup/route.ts. Everything here is about WHO the phone number belongs to.
 */

export type SelfRole = Exclude<Role, "admin">;
export const SELF_ROLES: SelfRole[] = ["customer", "vendor", "ngo"];
export const HOME: Record<Role, string> = { customer: "/c", vendor: "/v", ngo: "/n", admin: "/admin" };

/** The ready-made, already-approved demo account each side's Skip button signs in as. */
export const SKIP_PERSONA: Record<SelfRole, string> = { customer: "u_priya", vendor: "u_ravi", ngo: "u_joseph" };
/** TEST VERSION ONLY: the restaurant owner is the one demo vendor. The other demo vendor accounts (and their manager and staff) are not offered and cannot be signed into. */
export const OTHER_DEMO_VENDORS = ["u_ravi", "u_mgr1", "u_staff1", "u_staff2", "u_vendor2", "u_vendor3"];
export const skipPersonaFor = (role: SelfRole): string => (kitchenEnabled() && role === "vendor" ? "u_paris" : SKIP_PERSONA[role]);
export const demoSignInBlocked = (id: string): boolean => kitchenEnabled() && OTHER_DEMO_VENDORS.includes(id);

export { normalizePhone };

/** does this vendor (owner, manager or staff) work at a restaurant that has its own 3D kitchen? */
function ownsKitchenRestaurant(db: DB, p: Profile): boolean {
  const v = resolveOrg(db, p)?.vendor;
  return !!v && db.outlets.some((o) => o.vendorId === v.id && restaurantOf(o, v.businessName).replace(/\s*\(Demo\)\s*$/, "").trim() in RESTAURANT_THEME);
}

/** Where a signed-in user should land: vendors / NGOs without an application yet go to onboarding. */
export function homeFor(db: DB, p: Profile): string {
  if (p.role === "vendor" && !resolveOrg(db, p)) return "/v/onboarding"; // owners, and (P2) managers / staff of an organization, go to the dashboard
  if (p.role === "ngo" && !db.ngos.some((n) => n.ownerId === p.id)) return "/n/onboarding";
  // registered but not verified yet (waiting, asked for details, or turned down): the application page, with its status and chat
  if (p.role === "vendor" && db.vendors.some((v) => v.ownerId === p.id && v.status !== "Approved")) return "/v/onboarding";
  if (p.role === "ngo" && db.ngos.some((n) => n.ownerId === p.id && n.status !== "Approved")) return "/n/onboarding";
  // a vendor signs in, picks an outlet, then walks through the restaurant's door. On the test version every vendor does; on the live site (3D kitchens switched on) only an owner of a restaurant that has a
  // kitchen does, and every other vendor keeps the ordinary dashboard
  if (p.role === "vendor" && kitchenEnabled() && (testVersion() || ownsKitchenRestaurant(db, p))) return "/v/outlets";
  return HOME[p.role];
}

/**
 * Sign in by phone, or create the account the first time ("find or create").
 * - Same number + same side: signs back in to the SAME account (no duplicates).
 * - Same number on another side: a separate account (one number can be a customer, a vendor and an NGO).
 * - First time: a name (2+ characters) is required.
 */
export function loginOrSignup(i: { name?: string; phone: string; role: string }) {
  return write((tx): { profile: Profile; existing: boolean; home: string } => {
    if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (!SELF_ROLES.includes(i.role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
    const role = i.role as SelfRole;
    const key = normalizePhone(i.phone);
    if (key.length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
    const found = tx.db.profiles.find((p) => p.role === role && p.phone && normalizePhone(p.phone) === key);
    if (found) return { profile: found, existing: true, home: homeFor(tx.db, found) };
    // Vendors and NGOs do not appear by signing in: they register (and are verified by an admin) first. Customers sign up on the spot.
    if (role !== "customer") throw new RuleError("no_account", "No account with this number yet. Register first, then an admin verifies you.", 404);
    const name = (i.name ?? "").trim();
    if (name.length < 2) throw new RuleError("name_required", "First time here? Enter your name to create your account.");
    const profile: Profile = { id: newId("u"), name: name.slice(0, 80), phone: i.phone.trim(), role, createdAt: iso(tx.now), demo: otpMode() !== "real" };
    tx.db.profiles.push(profile);
    audit(tx, profile.id, "account_created", "profile", profile.id, `via phone sign-in as ${role}`);
    return { profile, existing: false, home: homeFor(tx.db, profile) };
  });
}

/** Demo-only: sign in as the approved demo account for a side, so the whole flow works immediately. Always logged. */
export function skipLogin(role: string) {
  return write((tx): { profile: Profile; home: string } => {
    if (role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (!SELF_ROLES.includes(role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
    const who = skipPersonaFor(role as SelfRole);
    const wanted = pgEnabled() ? toUuid(who) : who;   // (the database store keeps the demo ids as fixed uuids)
    const p = tx.db.profiles.find((x) => x.id === wanted && x.demo);
    if (!p) throw new RuleError("not_found", "The demo account for this side is missing. Run npm run seed.", 404, undefined, "not_found_demo_account_side");
    audit(tx, p.id, "demo_skip_login", "profile", p.id, `skip button on the ${role} sign-in`);
    return { profile: p, home: homeFor(tx.db, p) };
  });
}

/**
 * Step one of registering as a vendor or an NGO: the phone number is verified (by the route) and the account is created, with no application yet. The person then
 * answers the registration questions; an admin verifies them; only then can they list food or collect it. A number that already has an account on this side is refused: it signs in instead.
 */
export function registerApplicantAccount(i: { name?: string; phone: string; role: string }) {
  return write((tx): { profile: Profile; home: string } => {
    if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (i.role !== "vendor" && i.role !== "ngo") throw new RuleError("role_invalid", "Only vendors and NGOs register; customers just sign in.");
    const key = normalizePhone(i.phone);
    if (key.length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
    if (tx.db.profiles.some((p) => p.role === i.role && p.phone && normalizePhone(p.phone) === key)) throw new RuleError("already_registered", "This number already has an account. Sign in instead.", 409);
    const name = (i.name ?? "").trim();
    if (name.length < 2) throw new RuleError("name_required", "Enter your name.", 400, undefined, "name_required_enter_name");
    const profile: Profile = { id: newId("u"), name: name.slice(0, 80), phone: i.phone.trim(), role: i.role, createdAt: iso(tx.now), demo: true };
    tx.db.profiles.push(profile);
    audit(tx, profile.id, "account_created", "profile", profile.id, `registered as ${i.role}`);
    return { profile, home: homeFor(tx.db, profile) };
  });
}

// ---------------------------------------------------------------- explicit sign-in and create-account (a real app keeps the two apart)
export type { AccountRef };

/**
 * ONE PHONE NUMBER (and one Google account) = one account PER SIDE. The same person can be a customer, a vendor and an NGO with the same number: they are
 * separate accounts, and every lookup says which side it means.
 */
export async function findAccount(by: { role: string; phone?: string; googleSub?: string; email?: string }): Promise<AccountRef | null> {
  if (pgEnabled()) {
    if (by.googleSub) { const a = await pgAccountByGoogle(by.googleSub, by.role); if (a) return a; }
    if (by.phone) { const a = await pgAccountByPhone(normalizePhone(by.phone), by.role); if (a) return a; }
    if (by.email) { const a = await pgAccountByEmail(by.email, by.role); if (a) return a; }
    return null;
  }
  const mine = (await readDb()).profiles.filter((p) => p.role === by.role);
  const hit = (p: Profile) => ({ id: p.id, role: p.role, name: p.name, email: p.email });
  if (by.googleSub) { const p = mine.find((x) => x.googleSub === by.googleSub); if (p) return hit(p); }
  if (by.phone) { const k = normalizePhone(by.phone); const p = mine.find((x) => x.phone && normalizePhone(x.phone) === k); if (p) return hit(p); }
  if (by.email) { const e = by.email.toLowerCase(); const p = mine.find((x) => x.email?.toLowerCase() === e); if (p) return hit(p); }
  return null;
}

/** What is wrong with using this phone number to sign in or to create an account on this side? Null when it is fine. Checked BEFORE a code is sent, so no text is wasted. */
export async function checkAccountRules(i: { phone: string; role: string; mode: "signin" | "register" }): Promise<void> {
  if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
  if (!SELF_ROLES.includes(i.role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
  const found = await findAccount({ phone: i.phone, role: i.role });
  if (i.mode === "register" && found) throw new RuleError("already_registered", "You already have an account with this number. Sign in instead.", 409);
  if (i.mode === "signin" && !found) throw new RuleError(i.role === "customer" ? "no_account_customer" : "no_account", i.role === "customer" ? "There is no account with this number yet. Create an account first." : "No account with this number yet. Register first, then an admin verifies you.", 404);
}

/** Signs in to an account that already exists on this side (never creates one). The code has been checked by the caller. */
export function signInExisting(i: { phone?: string; googleSub?: string; role: string }) {
  return write((tx): { profile: Profile; home: string } => {
    const key = i.phone ? normalizePhone(i.phone) : "";
    const mine = tx.db.profiles.filter((p) => p.role === i.role);
    const found = (i.googleSub && mine.find((p) => p.googleSub === i.googleSub)) || (key && mine.find((p) => p.phone && normalizePhone(p.phone) === key)) || null;
    if (!found) throw new RuleError(i.role === "customer" ? "no_account_customer" : "no_account", "There is no account yet.", 404);
    audit(tx, found.id, "sign_in", "profile", found.id, i.googleSub ? "Google" : "phone code");
    return { profile: found, home: homeFor(tx.db, found) };
  });
}

/** Creates an account on a side (customer, vendor or NGO). A number, Google account or e-mail that already has one ON THIS SIDE is refused with "you already have an account". The phone or Google identity was verified by the caller. */
export function registerAccount(i: { name?: string; phone?: string; email?: string; googleSub?: string; role: string }) {
  return write((tx): { profile: Profile; home: string } => {
    if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (!SELF_ROLES.includes(i.role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
    const key = i.phone ? normalizePhone(i.phone) : "";
    if (i.phone && key.length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
    const email = i.email?.trim().toLowerCase() || undefined;
    const dup = tx.db.profiles.some((p) => p.role === i.role && ((key && p.phone && normalizePhone(p.phone) === key) || (i.googleSub && p.googleSub === i.googleSub) || (email && p.email?.toLowerCase() === email)));
    if (dup) throw new RuleError("already_registered", "You already have an account. Sign in instead.", 409);
    const name = (i.name ?? "").trim();
    if (name.length < 2) throw new RuleError("name_required", "Enter your name.", 400, undefined, "name_required_enter_name");
    const profile: Profile = { id: newId("u"), name: name.slice(0, 80), role: i.role as SelfRole, createdAt: iso(tx.now), demo: otpMode() !== "real", ...(i.phone ? { phone: i.phone.trim() } : {}), ...(email ? { email } : {}), ...(i.googleSub ? { googleSub: i.googleSub } : {}) };
    tx.db.profiles.push(profile);
    audit(tx, profile.id, "account_created", "profile", profile.id, `${i.googleSub ? "Google" : "phone code"} as ${i.role}`);
    return { profile, home: homeFor(tx.db, profile) };
  });
}

/** Remembers which Google account belongs to this person (found by their verified e-mail), so the next Google sign-in is recognised straight away. */
export function linkGoogle(profileId: string, googleSub: string, email: string) {
  return write((tx) => {
    const p = tx.db.profiles.find((x) => x.id === profileId);
    if (!p) throw new RuleError("not_found", "Account not found.", 404);
    if (p.googleSub && p.googleSub !== googleSub) throw new RuleError("google_conflict", "This account is already linked to another Google account.", 409);
    if (tx.db.profiles.some((x) => x.id !== profileId && x.role === p.role && x.googleSub === googleSub)) throw new RuleError("google_conflict", "This Google account belongs to another account.", 409);
    p.googleSub = googleSub; if (!p.email) p.email = email;
    audit(tx, p.id, "google_linked", "profile", p.id, "linked by verified e-mail");
    return p;
  });
}
