import { normalizePhone } from "./phone";
import { NEIGHBOURHOODS, areasIn, distanceKm, isArea, isPinned } from "./geo";
import type { DB, Ngo, Vendor } from "./types";
import type { Vars } from "./i18n/locales";

/**
 * The admin's checklist for one registration: facts the app can check by itself, so the admin reads "what is wrong or odd" instead of hunting for it.
 * Each check is { id, level, vars }: the sentence is the catalog entry `chk.<id>.<level>`. Pure function, no I/O (tested in tests/application-checks.test.ts).
 *   ok    nothing to do      warn  worth a question to the applicant      bad  do not approve until it is sorted out
 */
export type CheckLevel = "ok" | "warn" | "bad";
export interface Check { id: string; level: CheckLevel; vars?: Vars }
export interface ApplicationChecks { checks: Check[]; verdict: "ready" | "check" | "problems"; bad: number; warn: number }

const DAY = 86_400_000;
const lower = (s?: string) => (s ?? "").trim().toLowerCase();

/** `missing`: document addresses with no file behind them (lib/uploads.ts `missingUploads`; the caller looks, this stays free of I/O). */
export function applicationChecks(db: DB, kind: "vendor" | "ngo", rec: Vendor | Ngo, nowMs: number, missing: ReadonlySet<string> = new Set()): ApplicationChecks {
  const checks: Check[] = [];
  const add = (id: string, level: CheckLevel, vars?: Vars) => checks.push({ id, level, vars });
  const owner = db.profiles.find((p) => p.id === rec.ownerId);
  const v = kind === "vendor" ? (rec as Vendor) : undefined, n = kind === "ngo" ? (rec as Ngo) : undefined;
  const today = new Date(nowMs).toISOString().slice(0, 10);

  // who is behind it
  add("phone", normalizePhone(rec.phone ?? "").length === 10 ? "ok" : "warn", { phone: rec.phone }); // a well-formed number; it is not verified by text, and the sentence says so
  if (!rec.email) add("emailNone", "warn", {});
  else add("email", owner?.googleSub && lower(owner.email) === lower(rec.email) ? "ok" : "warn", { email: rec.email });

  // papers
  const docs = v ? v.documents : n!.registrationDocs;
  const gone = docs.filter((d) => missing.has(d)).length;
  if (gone > 0) add("docsMissing", "bad", { n: gone });
  else add("docs", docs.length > 0 ? "ok" : "bad", { n: docs.length });
  if (v) {
    const digits = v.fssaiNumber.replace(/\s/g, "");
    add("fssai", /^\d{14}$/.test(digits) ? "ok" : "bad", { number: v.fssaiNumber });
    const exp = typeof v.details?.fssaiExpiry === "string" ? v.details.fssaiExpiry : "";
    if (exp) {
      const days = Math.floor((Date.parse(exp) - Date.parse(today)) / DAY);
      add("licence", days < 0 ? "bad" : days <= 60 ? "warn" : "ok", { date: exp, days });
    } else add("licenceNone", "warn", {});
    add("upi", /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v.payoutUpi.trim()) ? "ok" : "warn", { upi: v.payoutUpi });
  } else {
    add("regno", n!.registrationNumber ? "ok" : "warn", { number: n!.registrationNumber ?? "" });
    if (!n!.eightyG) add("eightyG", "warn", {});
    else add("eightyG", n!.eightyG.validUntil < today ? "bad" : "ok", { number: n!.eightyG.number, date: n!.eightyG.validUntil });
    const d = n!.details ?? {};
    add("idProof", d.panNumber || d.darpanId ? "ok" : "warn", {});
    const served = Number(d.peopleServedPerDay ?? 0);
    if (served > 0) add("capacity", n!.capacityMeals > served * 10 ? "warn" : "ok", { cap: n!.capacityMeals, served });
  }

  // does it look like someone already registered?
  const pk = normalizePhone(rec.phone);
  const others = [
    ...db.vendors.filter((x) => x.id !== rec.id).map((x) => ({ same: !!v, who: x.businessName, phone: x.phone, email: x.email, id: x.fssaiNumber.replace(/\s/g, ""), name: x.businessName })),
    ...db.ngos.filter((x) => x.id !== rec.id).map((x) => ({ same: !!n, who: x.orgName, phone: x.phone, email: x.email, id: x.registrationNumber ?? "", name: x.orgName })),
  ];
  const myId = v ? v.fssaiNumber.replace(/\s/g, "") : n!.registrationNumber ?? "";
  const myName = lower(v ? v.businessName : n!.orgName);
  const dup: { what: string; who: string; same: boolean }[] = [];
  for (const o of others) {
    if (pk.length >= 10 && normalizePhone(o.phone) === pk) dup.push({ what: "phone", who: o.who, same: o.same });
    if (rec.email && lower(o.email) === lower(rec.email)) dup.push({ what: "email", who: o.who, same: o.same });
    if (myId && o.id && o.id === myId) dup.push({ what: v ? "fssai" : "regno", who: o.who, same: o.same });
    if (myName && lower(o.name) === myName) dup.push({ what: "name", who: o.who, same: o.same });
  }
  if (dup.length === 0) add("dup", "ok", {});
  // the same person may run a restaurant and a charity, so a number or e-mail shared ACROSS the two sides is only worth a question
  else for (const d of dup) add("dup", d.what === "name" || (!d.same && (d.what === "phone" || d.what === "email")) ? "warn" : "bad", { what: d.what, who: d.who });

  // can customers find it
  const place = v ? db.outlets.find((o) => o.vendorId === v.id) : n;
  const addr = place && "address" in place ? place.address : "";
  if (place && isPinned(place)) add("place", "ok", { lat: Number(place.lat).toFixed(5), lng: Number(place.lng).toFixed(5), address: addr, how: place.geo === "gps" ? "gps" : "pin" });
  else add("place", "warn", { address: addr });

  // does the chosen area agree with the address and the spot? (the area decides which customers and charities see the place first)
  const area = v ? (place as { neighbourhood?: string } | undefined)?.neighbourhood : n!.neighbourhood;
  if (place && isArea(area)) {
    const named = areasIn(addr);
    const far = isPinned(place) ? distanceKm(place, NEIGHBOURHOODS[area]) : 0;
    if (named.length > 0 && !named.includes(area)) add("area", "warn", { area, named: named.join(", ") });
    else if (far > 4) add("areaFar", "warn", { area, km: far.toFixed(1) });
    else add("area", "ok", { area });
  }

  add("answers", rec.details && Object.keys(rec.details).length > 0 ? "ok" : "warn", {});
  const order = { bad: 0, warn: 1, ok: 2 } as const;
  const sorted = checks.map((c, i) => ({ c, i })).sort((a, b) => order[a.c.level] - order[b.c.level] || a.i - b.i).map((x) => x.c);
  const bad = sorted.filter((c) => c.level === "bad").length, warn = sorted.filter((c) => c.level === "warn").length;
  return { checks: sorted, bad, warn, verdict: bad ? "problems" : warn ? "check" : "ready" };
}
