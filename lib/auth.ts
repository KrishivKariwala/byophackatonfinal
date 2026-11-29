import "server-only";
import { pgEnabled } from "./pg/db";
import { toUuid } from "./pg/uuid";
import { RuleError } from "./rules";
import { newId } from "./crypto";
import { write } from "./services";
import { audit, iso } from "./core";
import type { DB, Profile, Role } from "./types";
import { resolveOrg } from "./p2/org";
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

/** Compares phone numbers by their last 10 digits, so "+91 98765 43210" and "9876543210" are the same person. */
export function normalizePhone(s: string): string {
  const d = (s || "").replace(/\D/g, "");
  return d.length > 10 ? d.slice(-10) : d;
}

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
 * - Same number but a different side: refused with a clear message (one number = one account).
 * - First time: a name (2+ characters) is required.
 */
export function loginOrSignup(i: { name?: string; phone: string; role: string }) {
  return write((tx): { profile: Profile; existing: boolean; home: string } => {
    if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (!SELF_ROLES.includes(i.role as SelfRole)) throw new RuleError("role_invalid", "Choose Customer, Vendor or NGO.");
    const role = i.role as SelfRole;
    const key = normalizePhone(i.phone);
    if (key.length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
    const found = tx.db.profiles.find((p) => p.phone && normalizePhone(p.phone) === key);
    if (found) {
      if (found.role !== role)
        throw new RuleError("role_mismatch", `This number is registered as a ${found.role === "ngo" ? "NGO" : found.role}. Pick that side, or use a different number.`, 409, found.role === "ngo" ? { role: "NGO" } : { role: found.role, roleKey: `signin.role.${found.role}` });
      return { profile: found, existing: true, home: homeFor(tx.db, found) };
    }
    // Vendors and NGOs do not appear by signing in: they register (and are verified by an admin) first. Customers sign up on the spot.
    if (role !== "customer") throw new RuleError("no_account", "No account with this number yet. Register first, then an admin verifies you.", 404);
    const name = (i.name ?? "").trim();
    if (name.length < 2) throw new RuleError("name_required", "First time here? Enter your name to create your account.");
    const profile: Profile = { id: newId("u"), name: name.slice(0, 80), phone: i.phone.trim(), role, createdAt: iso(tx.now), demo: true };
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
 * answers the registration questions; an admin verifies them; only then can they list food or collect it. An existing number is refused: it signs in instead.
 */
export function registerApplicantAccount(i: { name?: string; phone: string; role: string }) {
  return write((tx): { profile: Profile; home: string } => {
    if (i.role === "admin") throw new RuleError("forbidden", "Admin access is provisioned, not self-selected.", 403, undefined, "forbidden_admin_access_provisioned");
    if (i.role !== "vendor" && i.role !== "ngo") throw new RuleError("role_invalid", "Only vendors and NGOs register; customers just sign in.");
    const key = normalizePhone(i.phone);
    if (key.length < 10) throw new RuleError("phone_invalid", "Enter a valid 10-digit mobile number.", 400, undefined, "phone_invalid_enter_valid_10");
    const found = tx.db.profiles.find((p) => p.phone && normalizePhone(p.phone) === key);
    if (found) throw new RuleError(found.role === i.role ? "already_registered" : "role_mismatch", found.role === i.role ? "This number already has an account. Sign in instead." : `This number is registered as a ${found.role === "ngo" ? "NGO" : found.role}. Use a different number.`, 409, found.role === "ngo" ? { role: "NGO" } : { role: found.role });
    const name = (i.name ?? "").trim();
    if (name.length < 2) throw new RuleError("name_required", "Enter your name.", 400, undefined, "name_required_enter_name");
    const profile: Profile = { id: newId("u"), name: name.slice(0, 80), phone: i.phone.trim(), role: i.role, createdAt: iso(tx.now), demo: true };
    tx.db.profiles.push(profile);
    audit(tx, profile.id, "account_created", "profile", profile.id, `registered as ${i.role}`);
    return { profile, home: homeFor(tx.db, profile) };
  });
}
