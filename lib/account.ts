import "server-only";
import { write } from "./services";
import { deleteUploads } from "./uploads";
import { audit, iso, requireRole } from "./core";
import { RuleError } from "./rules";
import { findAccount } from "./auth";
import { confirmPassword } from "./signin";
import { checkNewPassword, hashPassword } from "./passwords";
import { deleteCredential, setCredential } from "./credentials";
import { normalizePhone, toE164 } from "./phone";
import { toUuid } from "./pg/uuid";
import type { DB, Profile } from "./types";

/**
 * "My account": change the name, the sign-in number or the password, or close the account. For every side except the admin, whose account is provisioned by the platform.
 * The ready-made demo accounts are shared by everyone who opens the sign-in page, so nobody can change or close them.
 *
 * Closing an account removes the person (name, number, e-mail, Google identity, alerts, notifications) and, for a restaurant or charity, takes the business off the
 * app. Orders, donations, receipts and the audit record stay, without the person's details, because the other side and the impact figures rely on them.
 * It is refused while something is still open: an order, a live listing or a donation waiting to be collected.
 */
export const SHARED_DEMO_IDS = ["u_paris", "u_priya", "u_arjun", "u_sana", "u_ravi", "u_mgr1", "u_staff1", "u_staff2", "u_vendor2", "u_vendor3", "u_joseph", "u_ngo2", "u_ngo4", "u_admin"];
export const isSharedDemo = (p: Pick<Profile, "id" | "demo">) => p.demo && SHARED_DEMO_IDS.some((id) => p.id === id || p.id === toUuid(id));

export const CLOSED_NAME = "Deleted account";
const CLOSED_REASON = "The account was closed by its owner.";

function own(actor: Profile | null): Profile {
  const me = requireRole(actor, "customer", "vendor", "ngo");
  if (isSharedDemo(me)) throw new RuleError("shared_demo", "This is a shared demo account, so it cannot be changed or closed.", 403);
  return me;
}

export function renameAccount(actor: Profile | null, name: unknown) {
  return write((tx) => {
    const me = own(actor);
    const next = String(name ?? "").trim();
    if (next.length < 2) throw new RuleError("name_required", "Enter your name.", 400, undefined, "name_required_enter_name");
    const p = tx.db.profiles.find((x) => x.id === me.id)!;
    p.name = next.slice(0, 80);
    audit(tx, me.id, "account_renamed", "profile", me.id);
    return { name: p.name };
  });
}

/** Is this number free for this person? Returns it in full international form. */
async function freeNumber(me: Profile, raw: string): Promise<string> {
  const phone = toE164(raw);
  if (!phone) throw new RuleError("phone_invalid", "Enter a valid mobile number.");
  if (me.phone && normalizePhone(me.phone) === normalizePhone(phone)) throw new RuleError("phone_same", "That is already your number.", 409);
  const found = await findAccount({ phone, role: me.role });
  if (found && found.id !== me.id) throw new RuleError("phone_taken", "Another account already uses this number.", 409);
  return phone;
}

/** A new sign-in number. The current password proves it is the account's owner asking. */
export async function changePhone(actor: Profile | null, raw: string, password: unknown) {
  const me = own(actor);
  const phone = await freeNumber(me, raw);
  await confirmPassword(me.id, password);
  return write((tx) => {
    const key = normalizePhone(phone);
    if (tx.db.profiles.some((x) => x.id !== me.id && x.role === me.role && x.phone && normalizePhone(x.phone) === key)) throw new RuleError("phone_taken", "Another account already uses this number.", 409);
    const p = tx.db.profiles.find((x) => x.id === me.id)!;
    p.phone = phone;
    audit(tx, me.id, "phone_changed", "profile", me.id);
    return { phone };
  });
}

/** A new password. Every other browser signed in to this account is signed out. */
export async function changePassword(actor: Profile | null, current: unknown, next: unknown) {
  const me = own(actor);
  const password = checkNewPassword(next, me.phone);
  await confirmPassword(me.id, current);
  await setCredential(me.id, await hashPassword(password));
  await write((tx) => audit(tx, me.id, "password_changed", "profile", me.id));
  return me;
}

export type CloseBlocker = "orders" | "listings" | "handovers" | "claims";

/** What has to be finished before this account can be closed. */
export function closeBlockers(db: DB, me: Profile, nowMs: number): CloseBlocker[] {
  const out: CloseBlocker[] = [];
  const open = (s: string) => s === "Reserved" || s === "Ready";
  if (db.reservations.some((r) => r.customerId === me.id && open(r.status)) || db.holds.some((h) => h.customerId === me.id && h.status === "Active" && Date.parse(h.expiresAt) > nowMs)) out.push("orders");
  const vendor = db.vendors.find((v) => v.ownerId === me.id);
  if (vendor) {
    if (db.listings.some((l) => l.vendorId === vendor.id && (l.status === "Live" || l.status === "Paused") && Date.parse(l.windowEnd) > nowMs)) out.push("listings");
    if (db.reservations.some((r) => r.vendorId === vendor.id && open(r.status)) || db.donationBatches.some((b) => b.vendorId === vendor.id && b.status === "Claimed")) out.push("handovers");
  }
  const ngo = db.ngos.find((n) => n.ownerId === me.id);
  if (ngo && db.donationBatches.some((b) => b.claimedByNgoId === ngo.id && b.status === "Claimed")) out.push("claims");
  return out;
}

/** The word the person types to confirm. */
export const CLOSE_WORD = "DELETE";

export async function closeAccount(actor: Profile | null, confirm: unknown, password: unknown) {
  const who = own(actor);
  if (String(confirm ?? "").trim() !== CLOSE_WORD) throw new RuleError("confirm_word", `Type ${CLOSE_WORD} to confirm.`, 400, { word: CLOSE_WORD });
  await confirmPassword(who.id, password);
  const papers = await write((tx) => {
    const me = own(actor);
    if (String(confirm ?? "").trim() !== CLOSE_WORD) throw new RuleError("confirm_word", `Type ${CLOSE_WORD} to confirm.`, 400, { word: CLOSE_WORD });
    if (closeBlockers(tx.db, me, tx.now).length > 0) throw new RuleError("account_busy", "Finish or cancel what is still open before closing the account.", 409);
    const db = tx.db, at = iso(tx.now);
    const vendor = db.vendors.find((v) => v.ownerId === me.id);
    const ngo = db.ngos.find((n) => n.ownerId === me.id);
    // the registration papers and logo go with the account (listing photos stay with the order history)
    const papers = [...(vendor ? [...vendor.documents, ...(vendor.logoUrl ? [vendor.logoUrl] : [])] : []), ...(ngo?.registrationDocs ?? [])]
      .filter((u) => !db.listings.some((l) => l.imageUrl === u));
    if (vendor) {
      Object.assign(vendor, { status: "Rejected", rejectionReason: CLOSED_REASON, needsInfo: false, contactName: CLOSED_NAME, phone: "", email: "", payoutUpi: "", documents: [], details: {} });
      delete vendor.logoUrl;
      for (const m of db.memberships) if (m.vendorId === vendor.id && !m.revokedAt) m.revokedAt = at;
      for (const i of db.invites) if (i.vendorId === vendor.id && !i.acceptedAt && !i.revokedAt) i.revokedAt = at;
      for (const s of db.schedules ?? []) if (s.vendorId === vendor.id) s.paused = true;
    }
    if (ngo) Object.assign(ngo, { status: "Rejected", rejectionReason: CLOSED_REASON, needsInfo: false, contactPerson: CLOSED_NAME, phone: "", email: "", registrationDocs: [], details: {} });
    for (const m of db.memberships) if (m.userId === me.id && !m.revokedAt) m.revokedAt = at; // staff and managers leave the team
    db.follows = db.follows.filter((f) => f.customerId !== me.id);
    db.notifications = db.notifications.filter((n) => n.userId !== me.id);
    db.pushTokens = db.pushTokens.filter((x) => x.userId !== me.id);
    const p = db.profiles.find((x) => x.id === me.id)!;
    p.name = CLOSED_NAME;
    p.deletedAt = at;
    p.demo = false;
    delete p.phone; delete p.email; delete p.googleSub; delete p.homeLat; delete p.homeLng;
    audit(tx, me.id, "account_closed", "profile", me.id);
    return papers;
  });
  await deleteCredential(who.id);
  await deleteUploads(papers).catch((e) => console.error("closed account: its files could not be removed", (e as Error).message));
  return true;
}
