import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-phase6-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
process.env.VERCEL_ENV = "preview";

const store = await import("@/lib/store");
const { buildSeed } = await import("@/lib/seed");
const { ensureKitchen } = await import("@/lib/seed-kitchen");
const { passportFor, HOOD_MIN_OTHERS } = await import("@/lib/consumer/passport");
import type { DB } from "@/lib/types";

const DAY = 86_400_000;
function db0(): DB { const db = buildSeed(Date.now()); ensureKitchen(db, Date.now()); return db; }
let seq = 0;
const copy = (db: DB): DB => structuredClone(db);
const fresh = (db: DB) => { const p = { ...db.profiles.find((x) => x.id === "u_priya")!, id: `u_p6_${++seq}` }; db.profiles.push(p); return p; };
function listing(db: DB, title: string, outletId: string, o: Record<string, unknown> = {}) {
  const base = db.listings.find((l) => l.status === "Live")!; const n = Date.now(); const id = `p6_${++seq}`;
  db.listings.push({ ...base, id, vendorId: "v_paris", outletId, title, qtyAvailable: 5, qtyTotal: 5, status: "Live", windowStart: new Date(n - 60_000).toISOString(), windowEnd: new Date(n + 3 * 3_600_000).toISOString(), donationOnly: false, hiddenByAdmin: false, ...o });
  return id;
}
function pick(db: DB, customerId: string, outletId: string, daysAgo: number, qty = 1) {
  const base = db.reservations[0]; const n = Date.now(); const lid = listing(db, `Past dish ${++seq}`, outletId, { status: "Closed", qtyAvailable: 0 });
  db.reservations.push({ ...base, id: `p6r_${++seq}`, customerId, listingId: lid, outletId, vendorId: db.outlets.find((o) => o.id === outletId)!.vendorId, qty, status: "Picked up", pickedUpAt: new Date(n - daysAgo * DAY).toISOString(), createdAt: new Date(n - daysAgo * DAY - 3_600_000).toISOString() });
}
beforeEach(async () => { if (fs.existsSync(tmp)) fs.rmSync(tmp); await store.resetStore(buildSeed(Date.now())); });

describe("the rescue passport", () => {
  it("has one stamp per restaurant, counting orders and meals, the most recent first", () => {
    const db = db0(); const me = fresh(db);
    pick(db, me.id, "o_paris_1", 9, 2); pick(db, me.id, "o_paris_2", 4, 1); pick(db, me.id, "o_pita_2", 1, 3); // two outlets of Paris Panini are one stamp
    const p = passportFor(copy(db), me);
    expect(p.stamps.map((s) => s.name)).toEqual(["The Pizza Bakery", "Paris Panini"]);
    expect(p.stamps[1]).toMatchObject({ orders: 2, meals: 3 }); expect(p.stamps[0]).toMatchObject({ orders: 1, meals: 3 });
    expect(p.meals).toBe(6); expect(p.orders).toBe(3);
    expect(p.stamps[1].outletId).toBe("o_paris_2"); // sent to the outlet visited last
  });
  it("suggests places not yet stamped that have food on, never one already stamped", () => {
    const db = db0(); const me = fresh(db);
    listing(db, "Laura panini", "o_paris_1"); for (let k = 0; k < 8; k++) listing(db, `Margherita pizza ${k}`, "o_pita_2"); // (a place with a lot on ranks first)
    pick(db, me.id, "o_paris_1", 2);
    const next = passportFor(copy(db), me).next;
    expect(next.map((n) => n.name)).not.toContain("Paris Panini"); expect(next[0]).toMatchObject({ name: "The Pizza Bakery", live: 8 }); expect(next.length).toBeLessThanOrEqual(3);
  });
  it("a restaurant is one stamp under the name shown everywhere else, and is never also suggested as the next stamp", () => {
    const db = db0(); const me = fresh(db);
    const crumb = db.vendors.find((v) => v.businessName.startsWith("Crumb & Co."))!; const outlet = db.outlets.find((o) => o.vendorId === crumb.id)!;
    expect(outlet.name).toContain("Crumb & Co."); // an outlet named in its short form ("Crumb & Co. · Koramangala") under the account "Crumb & Co. Bakery (Demo)"
    pick(db, me.id, outlet.id, 2);
    const p = passportFor(copy(db), me);
    expect(p.stamps.map((x) => x.name)).toEqual(["Crumb & Co. Bakery"]);
    expect(p.next.map((x) => x.name)).not.toContain("Crumb & Co. Bakery"); expect(p.next.map((x) => x.name)).not.toContain("Crumb & Co.");
  });
  it("the streak only counts up and a missed week takes nothing from the best", () => {
    const db = db0(); const me = fresh(db);
    pick(db, me.id, "o_paris_1", 22); pick(db, me.id, "o_paris_1", 15); pick(db, me.id, "o_paris_1", 8); // three weeks in a row, then a week off
    const p = passportFor(copy(db), me);
    expect(p.bestStreakWeeks).toBe(3); expect(p.thisWeek).toBe(false);
    pick(db, me.id, "o_paris_1", 0);
    const q = passportFor(copy(db), me); expect(q.thisWeek).toBe(true); expect(q.bestStreakWeeks).toBeGreaterThanOrEqual(3);
  });
  it("neighbourhood totals are numbers only: everyone's rescues in the last 30 days, with the customer's own share", () => {
    const db = db0(); const me = fresh(db), other = fresh(db), old = fresh(db);
    pick(db, me.id, "o_pita_1", 3, 2); pick(db, other.id, "o_pita_1", 5, 4);
    const p = passportFor(copy(db), me);
    expect(p.hood).toMatchObject({ name: "Jayanagar", mine30: 2 }); expect(p.hood.meals30).toBeGreaterThanOrEqual(6); expect(p.hood.others).toBeGreaterThanOrEqual(1); // (others never includes the customer)
    expect(HOOD_MIN_OTHERS).toBeGreaterThanOrEqual(5); // the page shows these numbers only with enough other people
    pick(db, old.id, "o_pita_1", 45, 9); // 45 days ago is outside the month
    expect(passportFor(copy(db), me).hood).toEqual(p.hood);
    expect(JSON.stringify(p)).not.toContain(other.id); expect(JSON.stringify(p)).not.toContain(other.name);
  });
  it("counts others only, ignores pickups that have not happened yet on the demo clock, and weeks run Monday to Sunday", () => {
    const db = db0(); const me = fresh(db), other = fresh(db);
    pick(db, other.id, "o_pita_1", 2, 1); pick(db, me.id, "o_pita_1", 1, 1);
    const p = passportFor(copy(db), me); const before = p.hood.others;
    expect(before).toBeGreaterThanOrEqual(1);
    const base = db.reservations[0]; const lid = listing(db, "x", "o_pita_1", { status: "Closed", qtyAvailable: 0 });
    db.reservations.push({ ...base, id: `p6f_${++seq}`, customerId: fresh(db).id, listingId: lid, outletId: "o_pita_1", vendorId: "v_paris", qty: 5, status: "Picked up", pickedUpAt: new Date(Date.now() + 2 * DAY).toISOString() });
    expect(passportFor(copy(db), me).hood.others).toBe(before); // a pickup dated after "now" is not part of this month
    // Wednesday 2 Dec 2026, 10 pm India time: still the same week on Thursday 3 Dec, a new one from Monday 7 Dec
    const wed = Date.UTC(2026, 11, 2, 22, 0) - 330 * 60_000; const c = fresh(db);
    db.reservations.push({ ...base, id: `p6w_${++seq}`, customerId: c.id, listingId: lid, outletId: "o_paris_1", vendorId: "v_paris", qty: 1, status: "Picked up", pickedUpAt: new Date(wed).toISOString(), createdAt: new Date(wed - 3_600_000).toISOString() });
    expect(passportFor(copy(db), c, Date.UTC(2026, 11, 3, 2, 0) - 330 * 60_000).thisWeek).toBe(true);
    expect(passportFor(copy(db), c, Date.UTC(2026, 11, 6, 20, 0) - 330 * 60_000).thisWeek).toBe(true); // Sunday evening
    expect(passportFor(copy(db), c, Date.UTC(2026, 11, 7, 0, 30) - 330 * 60_000).thisWeek).toBe(false); // Monday just after midnight
  });
  it("is empty and kind for someone who has not collected anything yet", () => {
    const db = db0(); const me = fresh(db);
    const p = passportFor(copy(db), me);
    expect(p).toMatchObject({ meals: 0, orders: 0, stamps: [], streakWeeks: 0, bestStreakWeeks: 0, thisWeek: false });
  });
});
