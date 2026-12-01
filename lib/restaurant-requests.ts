import "server-only";
import { readDb } from "./store";
import { RuleError } from "./rules";
import { restaurantChecks } from "./restaurant-request-checks";
import { newId } from "./crypto";
import { write } from "./services";
import { approvedCtx, audit, iso, notifyT, requireRole } from "./core";
import { vendorCtx } from "./p2/org";
import { NEIGHBOURHOODS } from "./geo";
import { SEP, restaurantOf } from "./restaurant-name";
import { rateLimit } from "./ratelimit";
import { OPEN_STATUSES, REQUEST_FONT_FEELS, REQUEST_LIMITS as L, REQUEST_ROOMS, REQUEST_STYLES } from "./restaurant-request-options";
import type { DB, Outlet, Profile, RequestMenuItem, RequestMessageKind, RestaurantRequest, RestaurantRequestMessage } from "./types";

/**
 * Restaurant requests: how a restaurant gets listed.
 *   1. A vendor fills in the request (restaurant, first branch, contact, look and theme, photos, menu). It goes to the admins as "Submitted".
 *   2. An admin approves it, rejects it, or asks for more details ("Needs info").
 *   3. The vendor and the admin talk in the request's chat (files can be shared); the vendor edits and resubmits.
 *   4. When an admin approves, the restaurant's first outlet is created and it appears on the vendor's restaurants page. Not before.
 * Each step is one transaction and writes an audit row and a timeline message, so the history is complete. Postgres: supabase/migrations/0012_restaurant_requests.sql.
 */

export interface RequestInput {
  restaurantName: string; tagline?: string; cuisine?: string;
  branch: { name: string; address: string; neighbourhood: string; hours?: string };
  contact: { name: string; phone: string; email?: string; bestTime?: string };
  theme: { styles?: string[]; colors?: string[]; fontFeel?: string; room?: string; mood?: string; links?: string[]; logoUrl?: string };
  photos: string[];
  menu: RequestMenuItem[];
  licence: { fssaiNumber: string; fssaiExpiry?: string; gstin?: string };
  documents: string[];
  declared: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const UPLOAD = /^\/api\/uploads\/[\w.-]+$/;
const fail = (code: string, message: string, status = 400, vars?: Record<string, string | number>) => new RuleError(code, message, status, vars);
/** field names as the form shows them, so an error reads in the person's own language ("Restaurant name is required" -> its Hindi or Kannada form) */
const LABEL_KEYS: Record<string, string> = {
  "Restaurant name": "rr.f.restaurantName", Tagline: "rr.f.tagline", Cuisine: "rr.f.cuisine", Branch: "rr.f.branch", Address: "rr.f.address", Hours: "rr.f.hours", Area: "rr.f.area",
  "Contact name": "rr.f.contactName", "Best time": "rr.f.bestTime", Mood: "rr.f.mood", "Item name": "rr.err.itemName", Description: "rr.err.itemDesc", Message: "rr.err.message",
};
const lv = (label: string, more: Record<string, string | number> = {}) => ({ label, labelKey: LABEL_KEYS[label] ?? "", ...more });

function text(v: unknown, label: string, min: number, max: number, required = true): string {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (!s) { if (required) throw fail("field_required", `${label} is required.`, 400, lv(label)); return ""; }
  if (s.length < min) throw fail("field_short", `${label} is too short.`, 400, lv(label, { min }));
  if (s.length > max) throw fail("field_long", `${label} is too long (max ${max}).`, 400, lv(label, { max }));
  return s;
}
const ownFile = (url: unknown, userId: string, label: string): string => {
  const u = String(url ?? "");
  if (!UPLOAD.test(u) || !u.slice("/api/uploads/".length).startsWith(`${userId}-`)) throw fail("file_invalid", `${label}: use a file you uploaded.`, 400);
  return u;
};

/** Checks and tidies a request from the form. Throws a RuleError that names the field. */
export function cleanRequest(i: RequestInput, uploaderId: string): Omit<RestaurantRequest, "id" | "ref" | "vendorId" | "submittedBy" | "status" | "revision" | "createdAt" | "updatedAt"> {
  if (!i || typeof i !== "object") throw fail("bad_json", "Invalid request.");
  const hood = String(i.branch?.neighbourhood ?? "");
  if (!(hood in NEIGHBOURHOODS)) throw fail("field_required", "Area is required.", 400, lv("Area"));
  const c = NEIGHBOURHOODS[hood as keyof typeof NEIGHBOURHOODS];
  const email = typeof i.contact?.email === "string" ? i.contact.email.trim() : "";
  if (email && !EMAIL.test(email)) throw fail("email_invalid", "Enter a valid email address.");
  const phone = String(i.contact?.phone ?? "").trim();
  if (phone.replace(/\D/g, "").length < 10) throw fail("phone_invalid", "Enter a valid 10-digit mobile number.");
  const styles = [...new Set((i.theme?.styles ?? []).map(String))];
  if (styles.length > L.styles || styles.some((x) => !(REQUEST_STYLES as readonly string[]).includes(x))) throw fail("styles_invalid", "Choose up to four looks from the list.", 400, { max: L.styles });
  const colors = (i.theme?.colors ?? []).map((x) => String(x).trim()).filter(Boolean);
  if (colors.length > L.colors || colors.some((x) => !HEX.test(x))) throw fail("colors_invalid", "Brand colours must look like #a1b2c3 (up to three).", 400, { max: L.colors });
  const fontFeel = i.theme?.fontFeel ? String(i.theme.fontFeel) : undefined;
  if (fontFeel && !(REQUEST_FONT_FEELS as readonly string[]).includes(fontFeel)) throw fail("theme_invalid", "Choose from the options given.", 400);
  const room = i.theme?.room ? String(i.theme.room) : undefined;
  if (room && !(REQUEST_ROOMS as readonly string[]).includes(room)) throw fail("theme_invalid", "Choose from the options given.", 400);
  const links = (i.theme?.links ?? []).map((x) => String(x).trim()).filter(Boolean);
  if (links.length > L.links || links.some((x) => x.length > L.linkMax || !/^https?:\/\/\S+$/i.test(x))) throw fail("links_invalid", "Links must start with http:// or https:// (up to three).", 400, { max: L.links });
  const photos = Array.isArray(i.photos) ? i.photos : [];
  if (photos.length < L.photosMin) throw fail("photos_few", `Add at least ${L.photosMin} photos (the shopfront, the inside and the food).`, 400, { min: L.photosMin });
  if (photos.length > L.photosMax) throw fail("rr_photos_many", `Add at most ${L.photosMax} photos.`, 400, { max: L.photosMax });
  const menuIn = Array.isArray(i.menu) ? i.menu : [];
  if (menuIn.length < L.menuMin) throw fail("menu_few", `Add at least ${L.menuMin} menu items.`, 400, { min: L.menuMin });
  if (menuIn.length > L.menuMax) throw fail("menu_many", `Add at most ${L.menuMax} menu items.`, 400, { max: L.menuMax });
  const menu: RequestMenuItem[] = menuIn.map((m) => {
    const price = Number(m?.price);
    if (!Number.isInteger(price) || price < 1 || price > L.priceMax) throw fail("rr_price_invalid", `Prices are whole rupees from 1 to ${L.priceMax}.`, 400, { max: L.priceMax });
    const description = text(m?.description, "Description", 0, L.itemDescMax, false);
    return { name: text(m?.name, "Item name", 2, L.itemNameMax), price, veg: !!m?.veg, ...(description ? { description } : {}) };
  });
  const hours = text(i.branch?.hours, "Hours", 0, L.hoursMax, false), tagline = text(i.tagline, "Tagline", 0, L.taglineMax, false), cuisine = text(i.cuisine, "Cuisine", 0, L.cuisineMax, false);
  const bestTime = text(i.contact?.bestTime, "Best time", 0, L.bestTimeMax, false), mood = text(i.theme?.mood, "Mood", 0, L.moodMax, false);
  const branchName = text(i.branch?.name, "Branch", L.branchMin, L.branchMax);
  if (branchName.includes(SEP.trim())) throw fail("field_invalid", "Branch cannot contain a dot.", 400, lv("Branch"));
  const restaurantName = text(i.restaurantName, "Restaurant name", L.nameMin, L.nameMax);
  if (restaurantName.includes(SEP.trim())) throw fail("field_invalid", "Restaurant name cannot contain a dot.", 400, lv("Restaurant name"));
  const fssaiNumber = String(i.licence?.fssaiNumber ?? "").replace(/\s/g, "");
  if (!/^\d{14}$/.test(fssaiNumber)) throw fail("fssai_invalid", "Enter the 14-digit FSSAI licence number.", 400);
  const fssaiExpiry = String(i.licence?.fssaiExpiry ?? "").trim(), gstin = String(i.licence?.gstin ?? "").trim().toUpperCase();
  if (fssaiExpiry && !/^\d{4}-\d{2}-\d{2}$/.test(fssaiExpiry)) throw fail("field_invalid", "Licence valid until is not a date.", 400, lv("Licence valid until"));
  if (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) throw fail("gstin_invalid", "A GSTIN has 15 letters and digits.", 400);
  const documents = Array.isArray(i.documents) ? i.documents : [];
  if (documents.length < 1) throw fail("licence_file", "Attach your food licence certificate (a photo or PDF).", 400);
  if (documents.length > L.documentsMax) throw fail("documents_many", `Attach at most ${L.documentsMax} documents.`, 400, { max: L.documentsMax });
  if (i.declared !== true) throw fail("declare_required", "Tick the declaration to send the request.", 400);
  return {
    licence: { fssaiNumber, ...(fssaiExpiry ? { fssaiExpiry } : {}), ...(gstin ? { gstin } : {}) },
    documents: documents.map((d, k) => ownFile(d, uploaderId, `Document ${k + 1}`)),
    declared: true,
    restaurantName, ...(tagline ? { tagline } : {}), ...(cuisine ? { cuisine } : {}),
    branch: { name: branchName, address: text(i.branch?.address, "Address", L.addressMin, L.addressMax), neighbourhood: hood, lat: c.lat, lng: c.lng, ...(hours ? { hours } : {}) },
    contact: { name: text(i.contact?.name, "Contact name", 2, L.contactMax), phone, ...(email ? { email } : {}), ...(bestTime ? { bestTime } : {}) },
    theme: { styles, colors, ...(fontFeel ? { fontFeel } : {}), ...(room ? { room } : {}), ...(mood ? { mood } : {}), links, ...(i.theme?.logoUrl ? { logoUrl: ownFile(i.theme.logoUrl, uploaderId, "Logo") } : {}) },
    photos: photos.map((p, k) => ownFile(p, uploaderId, `Photo ${k + 1}`)),
    menu,
  };
}

// ---------------------------------------------------------------- helpers
const reqs = (db: DB) => (db.restaurantRequests ??= []);
const msgs = (db: DB) => (db.restaurantRequestMessages ??= []);
const isOpen = (r: RestaurantRequest) => (OPEN_STATUSES as readonly string[]).includes(r.status);
const admins = (db: DB) => db.profiles.filter((p) => p.role === "admin");

function log(tx: { db: DB; now: number }, r: RestaurantRequest, author: Profile, kind: RequestMessageKind, textIn = "", attachments: string[] = []): RestaurantRequestMessage {
  const m: RestaurantRequestMessage = { id: newId("rm"), requestId: r.id, authorId: author.id, authorRole: author.role === "admin" ? "admin" : "vendor", kind, text: textIn, attachments, at: iso(tx.now) };
  msgs(tx.db).push(m);
  r.updatedAt = m.at;
  return m;
}
function tellAdmins(tx: Parameters<typeof notifyT>[0], r: RestaurantRequest, key: string, vars: Record<string, string | number>) {
  for (const a of admins(tx.db)) notifyT(tx, a.id, key, vars, "restaurant_request", { requestId: r.id });
}

/** The request if this person may see it: the admins, or the people who run the vendor account it belongs to. */
function visible(db: DB, actor: Profile, id: string): RestaurantRequest {
  const r = reqs(db).find((x) => x.id === id);
  if (!r) throw new RuleError("not_found", "Request not found.", 404);
  if (actor.role === "admin") return r;
  if (actor.role === "vendor") {
    try { if (vendorCtx(db, actor).vendor.id === r.vendorId) return r; } catch { /* not a member of any vendor: falls through */ }
  }
  throw new RuleError("not_found", "Request not found.", 404);
}

// ---------------------------------------------------------------- vendor: submit, edit, withdraw
export function submitRestaurantRequest(actor: Profile | null, input: RequestInput) {
  return write((tx): RestaurantRequest => {
    const me = requireRole(actor, "vendor");
    const ctx = approvedCtx(tx.db, me, "outlet.manage");
    const clean = cleanRequest(input, me.id);
    rateLimit(`rr-submit:${me.id}`, 10, 3600_000, tx.now); // counted once the request is valid, so typos do not use it up
    const mine = reqs(tx.db).filter((r) => r.vendorId === ctx.vendor.id);
    if (mine.filter(isOpen).length >= L.openPerVendor) throw fail("request_limit", `You can have at most ${L.openPerVendor} requests waiting at a time.`, 409, { max: L.openPerVendor });
    const taken = (n: string) => n.toLowerCase() === clean.restaurantName.toLowerCase();
    const fallback = ctx.vendor.businessName.replace(/\s*\(Demo\)\s*$/, "");
    if (tx.db.outlets.some((o) => o.vendorId === ctx.vendor.id && taken(restaurantOf(o, fallback))) || mine.some((r) => isOpen(r) && taken(r.restaurantName)))
      throw fail("restaurant_exists", "You already have a restaurant or a waiting request with that name.", 409);
    const r: RestaurantRequest = { id: newId("rr"), ref: `RR-${1000 + tx.nextSeq()}`, vendorId: ctx.vendor.id, submittedBy: me.id, ...clean, status: "Submitted", revision: 1, createdAt: iso(tx.now), updatedAt: iso(tx.now) };
    reqs(tx.db).push(r);
    log(tx, r, me, "submitted");
    audit(tx, me.id, "restaurant_request_submitted", "restaurant_request", r.id, `${r.ref} ${r.restaurantName}`);
    tellAdmins(tx, r, "restaurantRequestNew", { ref: r.ref, name: r.restaurantName, owner: me.name.split(" (")[0] });
    return r;
  });
}

/** The vendor changes a request the admin sent back ("Needs info") and sends it in again. */
export function resubmitRestaurantRequest(actor: Profile | null, id: string, input: RequestInput, note?: string) {
  return write((tx): RestaurantRequest => {
    const me = requireRole(actor, "vendor");
    approvedCtx(tx.db, me, "outlet.manage");
    const r = visible(tx.db, me, id);
    if (r.status !== "Needs info") throw fail("request_locked", "A request can only be changed while the admin is asking for more details.", 409);
    const clean = cleanRequest(input, me.id);
    const fallback = vendorCtx(tx.db, me).vendor.businessName.replace(/\s*\(Demo\)\s*$/, "");
    const same = (n: string) => n.toLowerCase() === clean.restaurantName.toLowerCase();
    if (tx.db.outlets.some((o) => o.vendorId === r.vendorId && same(restaurantOf(o, fallback))) || reqs(tx.db).some((x) => x.id !== r.id && x.vendorId === r.vendorId && isOpen(x) && same(x.restaurantName)))
      throw fail("restaurant_exists", "You already have a restaurant or a waiting request with that name.", 409);
    Object.assign(r, clean, { status: "Submitted" as const, revision: r.revision + 1 });
    const n = typeof note === "string" ? note.trim().slice(0, L.messageMax) : "";
    log(tx, r, me, "resubmitted", n);
    audit(tx, me.id, "restaurant_request_resubmitted", "restaurant_request", r.id, `${r.ref} revision ${r.revision}`);
    tellAdmins(tx, r, "restaurantRequestUpdated", { ref: r.ref, name: r.restaurantName, owner: me.name.split(" (")[0] });
    return r;
  });
}

export function withdrawRestaurantRequest(actor: Profile | null, id: string) {
  return write((tx): RestaurantRequest => {
    const me = requireRole(actor, "vendor");
    approvedCtx(tx.db, me, "outlet.manage");
    const r = visible(tx.db, me, id);
    if (!isOpen(r)) throw fail("request_closed", "This request is already closed.", 409);
    r.status = "Withdrawn";
    log(tx, r, me, "withdrawn");
    audit(tx, me.id, "restaurant_request_withdrawn", "restaurant_request", r.id, r.ref);
    return r;
  });
}

// ---------------------------------------------------------------- the chat
export function postRequestMessage(actor: Profile | null, id: string, body: { text?: string; attachments?: string[] }) {
  return write((tx): RestaurantRequestMessage => {
    const me = requireRole(actor, "vendor", "admin");
    if (me.role === "vendor") approvedCtx(tx.db, me, "outlet.manage");
    const r = visible(tx.db, me, id);
    if (!isOpen(r) && r.status !== "Approved") throw fail("request_closed", "This request is closed, so the chat is closed too.", 409);
    rateLimit(`rr-msg:${me.id}`, 30, 600_000, tx.now);
    const textIn = text(body?.text, "Message", 0, L.messageMax, false);
    const files = (Array.isArray(body?.attachments) ? body.attachments : []);
    if (files.length > L.attachmentsMax) throw fail("attachments_many", `Share at most ${L.attachmentsMax} files at a time.`, 400, { max: L.attachmentsMax });
    const attachments = files.map((f, k) => ownFile(f, me.id, `File ${k + 1}`));
    if (!textIn && attachments.length === 0) throw fail("field_required", "Message is required.", 400, lv("Message"));
    const m = log(tx, r, me, "message", textIn, attachments);
    if (me.role === "admin") notifyT(tx, r.submittedBy, "restaurantRequestMessage", { ref: r.ref, name: r.restaurantName }, "restaurant_request", { requestId: r.id });
    else tellAdmins(tx, r, "restaurantRequestMessage", { ref: r.ref, name: r.restaurantName });
    return m;
  });
}

// ---------------------------------------------------------------- admin: decide
export type RequestDecision = "approve" | "needs_info" | "reject";
export function decideRestaurantRequest(actor: Profile | null, id: string, decision: RequestDecision, noteIn?: string) {
  return write((tx): { request: RestaurantRequest; outlet?: Outlet } => {
    const me = requireRole(actor, "admin");
    const r = reqs(tx.db).find((x) => x.id === id);
    if (!r) throw new RuleError("not_found", "Request not found.", 404);
    if (!isOpen(r)) throw fail("request_closed", "This request is already closed.", 409);
    if (decision !== "approve" && decision !== "needs_info" && decision !== "reject") throw fail("action_invalid", "Unknown action.");
    const note = typeof noteIn === "string" ? noteIn.replace(/[ \t]+/g, " ").trim() : "";
    if (note.length > L.messageMax) throw fail("field_long", `Message is too long (max ${L.messageMax}).`, 400, lv("Message", { max: L.messageMax }));
    if (decision !== "approve" && !note) throw fail(decision === "reject" ? "rr_reason_required" : "details_required", decision === "reject" ? "Give a reason." : "Say what details you need.", 400);
    const at = iso(tx.now);
    if (decision === "needs_info") {
      r.status = "Needs info";
      log(tx, r, me, "info_request", note);
      notifyT(tx, r.submittedBy, "restaurantRequestInfo", { ref: r.ref, name: r.restaurantName }, "restaurant_request", { requestId: r.id });
      audit(tx, me.id, "restaurant_request_info_requested", "restaurant_request", r.id, r.ref);
      return { request: r };
    }
    if (decision === "reject") {
      r.status = "Rejected"; r.decidedBy = me.id; r.decidedAt = at; r.decisionNote = note;
      log(tx, r, me, "rejected", note);
      notifyT(tx, r.submittedBy, "restaurantRequestRejected", { ref: r.ref, name: r.restaurantName, reason: note }, "restaurant_request", { requestId: r.id });
      audit(tx, me.id, "restaurant_request_rejected", "restaurant_request", r.id, `${r.ref}: ${note}`);
      return { request: r };
    }
    // approve: the restaurant's first outlet comes into being now, and not before. With a failed check it needs a written reason, as a registration does.
    if (!note && restaurantChecks(tx.db, r, tx.now).bad > 0) throw fail("rr_approve_reason", "A check failed. Write why you are approving it anyway.", 400);
    const vendor = tx.db.vendors.find((v) => v.id === r.vendorId);
    if (!vendor) throw new RuleError("not_found", "The vendor account no longer exists.", 404);
    const name = `${r.restaurantName}${SEP}${r.branch.name}`;
    if (tx.db.outlets.some((o) => o.vendorId === vendor.id && (o.name ?? "").toLowerCase() === name.toLowerCase())) throw fail("restaurant_exists", "You already have a restaurant or a waiting request with that name.", 409);
    const outlet: Outlet = { id: newId("o"), vendorId: vendor.id, name, address: r.branch.address, neighbourhood: r.branch.neighbourhood, lat: r.branch.lat, lng: r.branch.lng, hours: r.branch.hours ?? "10:00-23:00", payAtPickup: true }; // (pay at pickup is open to every customer; the restaurant can switch it off)
    tx.db.outlets.push(outlet);
    r.status = "Approved"; r.decidedBy = me.id; r.decidedAt = at; r.decisionNote = note || undefined; r.outletId = outlet.id;
    log(tx, r, me, "approved", note);
    notifyT(tx, r.submittedBy, "restaurantRequestApproved", { ref: r.ref, name: r.restaurantName }, "restaurant_request", { requestId: r.id, outletId: outlet.id });
    audit(tx, me.id, "restaurant_request_approved", "restaurant_request", r.id, `${r.ref} -> outlet ${outlet.id}`);
    return { request: r, outlet };
  });
}

// ---------------------------------------------------------------- reading
export interface RequestView { request: RestaurantRequest; messages: RestaurantRequestMessage[]; people: Record<string, string> }
const sortNew = (a: RestaurantRequest, b: RestaurantRequest) => (a.updatedAt < b.updatedAt ? 1 : -1);
const order: Record<string, number> = { Submitted: 0, "Needs info": 1, Approved: 2, Rejected: 3, Withdrawn: 4 };

/** Admins see every request, waiting ones first; a vendor sees only their own account's. */
export async function listRequests(actor: Profile, db?: DB): Promise<RestaurantRequest[]> {
  db ??= await readDb();
  const all = reqs(db);
  if (actor.role === "admin") return [...all].sort((a, b) => order[a.status] - order[b.status] || sortNew(a, b));
  let vendorId = "";
  try { vendorId = vendorCtx(db, actor).vendor.id; } catch { return []; }
  return all.filter((r) => r.vendorId === vendorId).sort(sortNew);
}

export async function getRequestView(actor: Profile, id: string, db?: DB): Promise<RequestView> {
  db ??= await readDb();
  const request = visible(db, actor, id);
  const messages = msgs(db).filter((m) => m.requestId === id).sort((a, b) => (a.at < b.at ? -1 : 1));
  const people: Record<string, string> = {};
  for (const m of messages) if (!people[m.authorId]) people[m.authorId] = (db.profiles.find((p) => p.id === m.authorId)?.name ?? "").split(" (")[0] || "—";
  const owner = db.profiles.find((p) => p.id === request.submittedBy);
  if (owner) people[owner.id] = owner.name.split(" (")[0];
  return { request, messages, people };
}

/** Whether this person may open an uploaded file because it belongs to a request they can see (used by the private uploads route). */
export async function canReadRequestFile(actor: Profile, name: string): Promise<boolean> {
  if (actor.role !== "admin" && actor.role !== "vendor") return false;
  const db = await readDb();
  const url = `/api/uploads/${name}`;
  const rs = reqs(db).filter((r) => r.photos.includes(url) || (r.documents ?? []).includes(url) || r.theme.logoUrl === url || msgs(db).some((m) => m.requestId === r.id && m.attachments.includes(url)));
  return rs.some((r) => { try { visible(db, actor, r.id); return true; } catch { return false; } });
}
