import "server-only";
import { readDb } from "./store";
import { RuleError } from "./rules";
import { write } from "./services";
import { audit, logApplication, notifyT, requireRole } from "./core";
import { rateLimit } from "./ratelimit";
import type { ApplicationKind, ApplicationMessage, DB, Ngo, Profile, Vendor } from "./types";

/**
 * Registration of vendors and NGOs: not anyone can list or collect food, so they register, answer the verification questions, and an admin verifies them.
 *   register (phone + code) -> answer the questions -> "Waiting for the admin" -> approve / ask for more details / reject, with a chat -> approved: they can work.
 * The application IS the vendor / ngo record in status "Pending" (services.submitVendorApplicationTx / submitNgoApplicationTx); this file adds the chat, "ask for
 * more details", and who may see what. Postgres: supabase/migrations/0013_applications.sql.
 */
const MAX_TEXT = 2000, MAX_FILES = 4;
const UPLOAD = /^\/api\/uploads\/[\w.-]+$/;
const msgs = (db: DB) => (db.applicationMessages ??= []);

export type ApplicationRecord = (Vendor | Ngo) & { kind: ApplicationKind; name: string };
const nameOf = (kind: ApplicationKind, r: Vendor | Ngo) => (kind === "vendor" ? (r as Vendor).businessName : (r as Ngo).orgName);
const find = (db: DB, kind: ApplicationKind, id: string) => (kind === "vendor" ? db.vendors.find((x) => x.id === id) : db.ngos.find((x) => x.id === id));

/** The application if this person may see it: the admins, or the person who applied. */
function visible(db: DB, actor: Profile, kind: ApplicationKind, id: string): Vendor | Ngo {
  const r = find(db, kind, id);
  if (!r || (actor.role !== "admin" && !(actor.role === kind && r.ownerId === actor.id))) throw new RuleError("not_found", "Application not found.", 404, undefined, "not_found_application_not_found");
  return r;
}

/** Admin: ask the applicant for more details. The question goes into the chat; the application stays Pending, marked as waiting for their answer. */
export function requestMoreInfo(actor: Profile | null, kind: ApplicationKind, id: string, noteIn: string) {
  return write((tx) => {
    const me = requireRole(actor, "admin");
    const r = find(tx.db, kind, id);
    if (!r) throw new RuleError("not_found", "Application not found.", 404, undefined, "not_found_application_not_found");
    if (r.status === "Approved") throw new RuleError("request_closed", "This request is already closed.", 409);
    const note = String(noteIn ?? "").replace(/[ \t]+/g, " ").trim();
    if (!note) throw new RuleError("details_required", "Say what details you need.", 400);
    if (note.length > MAX_TEXT) throw new RuleError("field_long", `Message is too long (max ${MAX_TEXT}).`, 400, { label: "Message", labelKey: "rr.err.message", max: MAX_TEXT });
    r.status = "Pending"; r.needsInfo = true; r.rejectionReason = undefined;
    logApplication(tx, kind, id, me, "info_request", note);
    notifyT(tx, r.ownerId, "applicationInfo", {}, "application", { kind, id });
    audit(tx, me.id, `${kind}_info_requested`, kind, id, note.slice(0, 120));
    return r;
  });
}

/** The chat on an application: the applicant and the admins. Open while the application is waiting or approved; closed after a rejection until they apply again. */
export function postApplicationMessage(actor: Profile | null, kind: ApplicationKind, id: string, body: { text?: string; attachments?: string[] }) {
  return write((tx): ApplicationMessage => {
    const me = requireRole(actor, kind, "admin");
    const r = visible(tx.db, me, kind, id);
    if (r.status === "Rejected") throw new RuleError("request_closed", "This request is already closed.", 409);
    rateLimit(`app-msg:${me.id}`, 30, 600_000, tx.now);
    const text = String(body?.text ?? "").replace(/[ \t]+/g, " ").trim();
    if (text.length > MAX_TEXT) throw new RuleError("field_long", `Message is too long (max ${MAX_TEXT}).`, 400, { label: "Message", labelKey: "rr.err.message", max: MAX_TEXT });
    const files = Array.isArray(body?.attachments) ? body.attachments : [];
    if (files.length > MAX_FILES) throw new RuleError("attachments_many", `Share at most ${MAX_FILES} files at a time.`, 400, { max: MAX_FILES });
    for (const f of files) if (!UPLOAD.test(f) || !f.slice("/api/uploads/".length).startsWith(`${me.id}-`)) throw new RuleError("file_invalid", "Use a file you uploaded yourself.", 400);
    if (!text && files.length === 0) throw new RuleError("field_required", "Message is required.", 400, { label: "Message", labelKey: "rr.err.message" });
    const m = logApplication(tx, kind, id, me, "message", text, files);
    if (me.role === "admin") notifyT(tx, r.ownerId, "applicationMessage", { name: nameOf(kind, r) }, "application", { kind, id });
    else for (const a of tx.db.profiles.filter((p) => p.role === "admin")) notifyT(tx, a.id, "applicationMessage", { name: nameOf(kind, r) }, "application", { kind, id });
    return m;
  });
}

export interface ApplicationView { kind: ApplicationKind; record: Vendor | Ngo; name: string; messages: ApplicationMessage[]; people: Record<string, string> }

/** One application with its chat. The applicant sees their own; an admin passes the id. */
export async function getApplicationView(actor: Profile, kind: ApplicationKind, id?: string, db?: DB): Promise<ApplicationView | null> {
  db ??= await readDb();
  const rec = id ? visible(db, actor, kind, id) : (kind === "vendor" ? db.vendors.find((v) => v.ownerId === actor.id) : db.ngos.find((n) => n.ownerId === actor.id));
  if (!rec) return null;
  const messages = msgs(db).filter((m) => m.kind === kind && m.applicationId === rec.id).sort((a, b) => (a.at < b.at ? -1 : 1));
  const people: Record<string, string> = {};
  for (const m of messages) if (!people[m.authorId]) people[m.authorId] = (db.profiles.find((p) => p.id === m.authorId)?.name ?? "").split(" (")[0] || "—";
  const owner = db.profiles.find((p) => p.id === rec.ownerId); if (owner) people[owner.id] = owner.name.split(" (")[0];
  return { kind, record: rec, name: nameOf(kind, rec), messages, people };
}

/** Whether this person may open an uploaded file because it is shared in an application chat they take part in (used by the private uploads route). */
export async function canReadApplicationFile(actor: Profile, name: string): Promise<boolean> {
  if (actor.role !== "vendor" && actor.role !== "ngo" && actor.role !== "admin") return false;
  const db = await readDb(), url = `/api/uploads/${name}`;
  return msgs(db).some((m) => m.attachments.includes(url) && (() => { try { visible(db, actor, m.kind, m.applicationId); return true; } catch { return false; } })());
}
