import "server-only";
import { readDb } from "../store";
import { RuleError } from "../rules";
import { newId } from "../crypto";
import { write } from "../services";
import { audit, iso, ngoOf, notifyOutletT, requireRole } from "../core";
import { cfg } from "./settings";
import { can, resolveOrg } from "./org";
import type { DB, DistributionLog, Profile } from "../types";

/**
 * P2 feature 8: distribution log. After collecting a donation a charity can record how it was used: servings, people reached,
 * the centre, notes and (optionally) photos. The vendor sees a summary, and the people-reached figure feeds the impact certificate.
 * Photos are optional and private (only the filing charity, the donating vendor's owner/managers and admins can open them).
 * The upload form reminds charities not to photograph faces; nothing is stored about individuals.
 */

export const MAX_PHOTOS = 3;
const PHOTO = /^\/api\/uploads\/[\w.-]+\.(jpg|png|webp)$/;

export interface LogInput { servings: number; beneficiaries: number; centreName: string; notes?: string; photoUrls?: string[] }

export function fileDistributionLog(actor: Profile | null, batchId: string, i: LogInput) {
  return write((tx): DistributionLog => {
    const me = requireRole(actor, "ngo");
    const { db, now } = tx;
    if (!cfg(db).flags.distributionLog) throw new RuleError("feature_off", "Distribution logs are switched off.", 403, undefined, "feature_off_distribution_logs_are");
    const n = ngoOf(db, me);
    const b = db.donationBatches.find((x) => x.id === batchId);
    if (!b || b.claimedByNgoId !== n.id) throw new RuleError("not_found", "Donation not found.", 404, undefined, "not_found_donation_not_found");
    if (b.status !== "Collected") throw new RuleError("not_collected", "You can log distribution once the donation has been collected.", 409);
    if (db.distributionLogs.some((x) => x.batchId === b.id)) throw new RuleError("already_logged", "A distribution log was already filed for this donation.", 409);
    const servings = Number(i.servings), people = Number(i.beneficiaries);
    if (!Number.isInteger(servings) || servings < 1 || servings > 100_000) throw new RuleError("servings_invalid", "Enter how many servings were distributed (a whole number, 1 or more).");
    if (!Number.isInteger(people) || people < 0 || people > 100_000) throw new RuleError("people_invalid", "Enter how many people were reached (a whole number, 0 or more).");
    const centre = String(i.centreName ?? "").trim();
    if (centre.length < 2 || centre.length > 120) throw new RuleError("centre_invalid", "Enter the name of the centre or place where food was served.");
    const notes = String(i.notes ?? "").trim();
    if (notes.length > 1000) throw new RuleError("notes_long", "Keep notes under 1000 characters.");
    const photos = (i.photoUrls ?? []).map(String);
    if (photos.length > MAX_PHOTOS) throw new RuleError("photos_many", `At most ${MAX_PHOTOS} photos.`, 400, { max: MAX_PHOTOS });
    for (const u of photos) {
      if (!PHOTO.test(u)) throw new RuleError("photo_invalid", "Photos must be JPG, PNG or WebP files uploaded here.", 400, undefined, "photo_invalid_photos_must_jpg");
      if (!u.startsWith(`/api/uploads/${me.id}-`)) throw new RuleError("photo_invalid", "You can only attach photos you uploaded.", 400, undefined, "photo_invalid_only_attach_photos");
    }
    const log: DistributionLog = { id: newId("dl"), batchId: b.id, ngoId: n.id, vendorId: b.vendorId, servings, beneficiaries: people, centreName: centre, notes: notes || undefined, photoUrls: photos, createdAt: iso(now) };
    db.distributionLogs.push(log);
    const vendor = db.vendors.find((v) => v.id === b.vendorId)!;
    notifyOutletT(tx, vendor, b.outletId, people ? "servedFromPeople" : "servedFrom", { org: n.orgName, servings, ref: b.ref, people, centre }, "generic", { batchId: b.id });
    audit(tx, me.id, "distribution_logged", "donation_batch", b.id, `${servings} servings, ${people} people`);
    return log;
  });
}

/** Vendor side: a summary per collected donation. Owners/managers see photos; staff see the summary only. */
export function distributionSummaryFor(db: DB, vendorId: string, outletIds: string[] | null) {
  return db.distributionLogs.filter((l) => l.vendorId === vendorId && (!outletIds || outletIds.includes(db.donationBatches.find((b) => b.id === l.batchId)?.outletId ?? "")))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).map((l) => ({ ...l, ngoName: db.ngos.find((n) => n.id === l.ngoId)?.orgName ?? "Charity", ref: db.donationBatches.find((b) => b.id === l.batchId)?.ref ?? "" }));
}

/** Who may open an uploaded file besides its uploader: the donating vendor's owner/managers and the filing charity, for photos attached to a log. */
export async function canReadLogPhoto(actor: Profile, name: string): Promise<boolean> {
  const db = await readDb();
  const url = `/api/uploads/${name}`;
  const log = db.distributionLogs.find((l) => l.photoUrls.includes(url));
  if (!log) return false;
  if (actor.role === "ngo") return db.ngos.some((n) => n.ownerId === actor.id && n.id === log.ngoId);
  if (actor.role === "vendor") {
    const org = resolveOrg(db, actor);
    return !!org && org.vendor.id === log.vendorId && can(org.role, "distribution.view");
  }
  return false;
}

// ---------------------------------------------------------------- the charity's own history
export interface DistributionRow {
  id: string; batchId: string; ref: string; loggedAt: string; collectedAt: string; restaurant: string; item: string; qty: number;
  servings: number; beneficiaries: number; centreName: string; notes?: string; photoUrls: string[];
}
export interface PendingLog { batchId: string; ref: string; collectedAt: string; restaurant: string; item: string; qty: number }

/**
 * Everything a charity has logged about how its donations were used (newest first), the collected donations it has not logged yet, and the running totals. Worked out from the
 * database every time, so a log filed a second ago is here a second later and nothing is ever stored twice. `from` / `to` are Bengaluru dates (YYYY-MM-DD) on the day it was logged.
 */
export function buildDistributionHistory(db: DB, ngoId: string, range?: { from?: string; to?: string }) {
  const from = range?.from ? Date.parse(`${range.from}T00:00:00+05:30`) : -Infinity;
  const to = range?.to ? Date.parse(`${range.to}T23:59:59.999+05:30`) : Infinity;
  if (range?.from && !Number.isFinite(from)) throw new RuleError("date_invalid", "Choose a valid start date.");
  if (range?.to && !Number.isFinite(to)) throw new RuleError("date_invalid", "Choose a valid end date.", 400, undefined, "date_invalid_choose_valid_end");
  const batch = (id: string) => db.donationBatches.find((b) => b.id === id);
  const name = (batchOutletId: string, vendorId: string) => {
    const v = db.vendors.find((x) => x.id === vendorId), o = db.outlets.find((x) => x.id === batchOutletId);
    return (o?.name ?? v?.businessName ?? "Restaurant").replace(/\s*\(Demo\)\s*$/, "").replace(/\s*\(Demo\)\s*·/, " ·");
  };
  const rows: DistributionRow[] = db.distributionLogs.filter((l) => l.ngoId === ngoId && Date.parse(l.createdAt) >= from && Date.parse(l.createdAt) <= to)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).map((l) => {
      const b = batch(l.batchId);
      return { id: l.id, batchId: l.batchId, ref: b?.ref ?? "", loggedAt: l.createdAt, collectedAt: b?.collectedAt ?? l.createdAt, restaurant: b ? name(b.outletId, b.vendorId) : "Restaurant", item: b?.title ?? "", qty: b?.qty ?? 0,
        servings: l.servings, beneficiaries: l.beneficiaries, centreName: l.centreName, notes: l.notes, photoUrls: l.photoUrls };
    });
  const logged = new Set(db.distributionLogs.map((l) => l.batchId));
  const pending: PendingLog[] = db.donationBatches.filter((b) => b.claimedByNgoId === ngoId && b.status === "Collected" && !logged.has(b.id))
    .sort((a, b) => Date.parse(b.collectedAt ?? b.createdAt) - Date.parse(a.collectedAt ?? a.createdAt)).map((b) => ({ batchId: b.id, ref: b.ref, collectedAt: b.collectedAt ?? b.createdAt, restaurant: name(b.outletId, b.vendorId), item: b.title, qty: b.qty }));
  const totals = {
    logged: rows.length, servings: rows.reduce((s, r) => s + r.servings, 0), people: rows.reduce((s, r) => s + r.beneficiaries, 0),
    places: new Set(rows.map((r) => r.centreName.trim().toLowerCase())).size,
  };
  return { rows, pending, totals };
}

export async function distributionHistory(actor: Profile | null, range?: { from?: string; to?: string }) {
  const me = requireRole(actor, "ngo");
  const db = await readDb();
  const n = ngoOf(db, me);
  return buildDistributionHistory(db, n.id, range);
}

const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; // (a cell that starts with = + - @ is never run as a formula in a spreadsheet)
export function distributionCsv(rows: DistributionRow[]): string {
  const ist = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3600_000).toISOString().slice(0, 16).replace("T", " ");
  const head = ["Logged on (IST)", "Collected on (IST)", "Donation", "Restaurant", "Item", "Portions collected", "Servings given", "People reached", "Place served", "Notes"];
  return [head, ...rows.map((r) => [ist(r.loggedAt), ist(r.collectedAt), r.ref, r.restaurant, r.item, r.qty, r.servings, r.beneficiaries, r.centreName, r.notes ?? ""])].map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n";
}
