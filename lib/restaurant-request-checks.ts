import { normalizePhone } from "./phone";
import { NEIGHBOURHOODS, areasIn, isArea } from "./geo";
import { restaurantOf } from "./restaurant-name";
import type { Check, CheckLevel } from "./application-checks";
import type { DB, RestaurantRequest } from "./types";
import type { Vars } from "./i18n/locales";

/**
 * The admin's checklist for one "Add a restaurant" request: the same kind of facts, in the same words, as a registration (lib/application-checks.ts).
 * Pure function, no I/O. `missing`: document addresses with no file behind them (the caller looks).
 */
export function restaurantChecks(db: DB, r: RestaurantRequest, nowMs: number, missing: Set<string> = new Set()) {
  const checks: Check[] = [];
  const add = (id: string, level: CheckLevel, vars?: Vars) => checks.push({ id, level, vars });
  const today = new Date(nowMs).toISOString().slice(0, 10);

  add("phone", normalizePhone(r.contact.phone).length === 10 ? "ok" : "warn", { phone: r.contact.phone });
  if (!r.contact.email) add("emailNone", "warn", {});

  const docs = r.documents ?? [], gone = docs.filter((d) => missing.has(d)).length;
  if (gone > 0) add("docsMissing", "bad", { n: gone });
  else add("docs", docs.length > 0 ? "ok" : "bad", { n: docs.length });

  const fssai = (r.licence?.fssaiNumber ?? "").replace(/\s/g, "");
  add("fssai", /^\d{14}$/.test(fssai) ? "ok" : "bad", { number: r.licence?.fssaiNumber ?? "" });
  const until = r.licence?.fssaiExpiry;
  if (until) { const days = Math.ceil((Date.parse(until) - Date.parse(today)) / 86_400_000); add("licence", days < 0 ? "bad" : days <= 60 ? "warn" : "ok", { date: until, days }); }
  else add("licenceNone", "warn", {});

  // is this name, or this licence number, already someone else's?
  const name = r.restaurantName.trim().toLowerCase();
  const dups: { what: string; who: string; level: CheckLevel }[] = [];
  for (const v of db.vendors) {
    const mine = v.id === r.vendorId, shown = v.businessName.replace(/\s*\(Demo\)\s*$/, "");
    if (!mine && fssai && v.fssaiNumber.replace(/\s/g, "") === fssai) dups.push({ what: "fssai", who: shown, level: "bad" });
    const names = db.outlets.filter((o) => o.vendorId === v.id && o.id !== r.outletId).map((o) => restaurantOf(o, shown).trim().toLowerCase());
    if (!mine && names.includes(name)) dups.push({ what: "name", who: shown, level: "warn" });
  }
  if (!dups.length) add("dup", "ok", {});
  else for (const d of dups) add("dup", d.level, { what: d.what, who: d.who });

  const area = r.branch.neighbourhood;
  if (isArea(area) && NEIGHBOURHOODS[area]) {
    const named = areasIn(r.branch.address);
    add("area", named.length > 0 && !named.includes(area) ? "warn" : "ok", { area, named: named.join(", ") });
  }
  add("declared", r.declared ? "ok" : "bad", {});

  const order = { bad: 0, warn: 1, ok: 2 } as const;
  const sorted = checks.map((c, i) => ({ c, i })).sort((a, b) => order[a.c.level] - order[b.c.level] || a.i - b.i).map((x) => x.c);
  const bad = sorted.filter((c) => c.level === "bad").length, warn = sorted.filter((c) => c.level === "warn").length;
  return { checks: sorted, bad, warn, verdict: (bad ? "problems" : warn ? "check" : "ready") as "problems" | "check" | "ready" };
}

/** a short, readable reference for the report: REG-RST-1A2B3C */
export const restaurantReportRef = (id: string) => `REG-RST-${id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`;
