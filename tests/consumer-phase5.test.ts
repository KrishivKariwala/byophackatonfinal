import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-phase5-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
process.env.VERCEL_ENV = "preview";

const store = await import("@/lib/store");
const { buildSeed } = await import("@/lib/seed");
const { ensureKitchen } = await import("@/lib/seed-kitchen");
const usual = await import("@/lib/consumer/usual");
const alerts = await import("@/lib/consumer/alerts");
const wish = await import("@/lib/consumer/wish");
const { pickupIcs } = await import("@/lib/consumer/ics");
import type { DB } from "@/lib/types";

const DAY = 86_400_000;
function db0(): DB { const db = buildSeed(Date.now()); ensureKitchen(db, Date.now()); return db; }
let seq = 0;
function list(db: DB, title: string, outletId: string, o: Record<string, unknown> = {}) {
  const base = db.listings.find((l) => l.status === "Live")!; const n = Date.now(); const id = `p5_${++seq}`;
  db.listings.push({ ...base, id, vendorId: "v_paris", outletId, title, diet: "Vegetarian", qtyAvailable: 5, qtyTotal: 5, status: "Live", windowStart: new Date(n - 60_000).toISOString(), windowEnd: new Date(n + 3 * 3_600_000).toISOString(), safeUntil: new Date(n + 5 * 3_600_000).toISOString(), donationOnly: false, hiddenByAdmin: false, originalPrice: 300, rescuePrice: 150, ...o });
  return id;
}
function picked(db: DB, customerId: string, listingId: string, outletId: string, daysAgo = 1, method: "online" | "pay_at_pickup" = "online") {
  const base = db.reservations[0]; const n = Date.now();
  db.reservations.push({ ...base, id: `p5r_${++seq}`, customerId, listingId, outletId, vendorId: "v_paris", status: "Picked up", method, pickedUpAt: new Date(n - daysAgo * DAY).toISOString(), createdAt: new Date(n - daysAgo * DAY - 3_600_000).toISOString() });
}
// (the item cache is keyed by the store object, which a real write replaces: a test that edits one in place looks at a copy each time)
const copy = (db: DB): DB => structuredClone(db);
// a customer with no history of their own (the seed gives the demo customers plenty)
const fresh = (db: DB) => { const p = { ...db.profiles.find((x) => x.id === "u_priya")!, id: `u_p5_${++seq}` }; db.profiles.push(p); return p; };
beforeEach(async () => { if (fs.existsSync(tmp)) fs.rmSync(tmp); await store.resetStore(buildSeed(Date.now())); });

describe("Reserve my usual and Order again", () => {
  it("the usual is the most collected dish that the same restaurant has on today", () => {
    const db = db0(); const me = fresh(db);
    const old1 = list(db, "Margherita pizza", "o_pita_2", { status: "Closed", qtyAvailable: 0 }), old2 = list(db, "Laura panini", "o_paris_1", { status: "Closed", qtyAvailable: 0 });
    picked(db, me.id, old1, "o_pita_2", 3); picked(db, me.id, old1, "o_pita_2", 2); picked(db, me.id, old2, "o_paris_1", 1);
    const today1 = list(db, "Margherita pizza", "o_pita_2"); list(db, "Laura panini", "o_paris_1");
    const u = usual.usualFor(db, me);
    expect(u?.item?.id).toBe(today1); expect(u?.picks).toBe(2); expect(u?.title).toBe("Margherita pizza");
    expect(u?.method).toBe("online"); // a customer who has not yet earned pay-at-pickup always goes through the checkout
  });
  it("nothing is offered when it is not on today, is sold out, or is at another outlet; and other people's orders never count", () => {
    const db = db0(); const me = fresh(db), other = fresh(db);
    const old = list(db, "Margherita pizza", "o_pita_2", { status: "Closed", qtyAvailable: 0 });
    picked(db, me.id, old, "o_pita_2");
    expect(usual.usualFor(copy(db), me)).toBeNull(); // not on today
    list(db, "Margherita pizza", "o_pita_2", { qtyAvailable: 0 });
    expect(usual.usualFor(copy(db), me)).toBeNull(); // sold out
    list(db, "Margherita pizza", "o_pita_1");
    expect(usual.usualFor(copy(db), me)).toBeNull(); // another outlet of the same restaurant is a different place
    list(db, "Margherita pizza", "o_pita_2");
    expect(usual.usualFor(copy(db), me)?.item).toBeTruthy(); // ...and once it is on at the same outlet, it shows
    expect(usual.usualFor(copy(db), other)).toBeNull(); // someone else's history is not mine
  });
  it("order again points each collected order at today's listing of the same dish", () => {
    const db = db0(); const me = fresh(db), other = fresh(db);
    const old = list(db, "Laura panini", "o_paris_1", { status: "Closed", qtyAvailable: 0 }); picked(db, me.id, old, "o_paris_1");
    const rid = db.reservations[db.reservations.length - 1].id;
    const today = list(db, "Laura PANINI", "o_paris_1", { rescuePrice: 99 });
    expect(usual.reorderTargets(db, me)[rid]).toMatchObject({ listingId: today, price: 99, left: 5 });
    expect(Object.keys(usual.reorderTargets(db, other))).not.toContain(rid);
  });
});

describe("order again on a dish that is still on", () => {
  it("offers the same listing again when it still has stock", () => {
    const db = db0(); const me = fresh(db);
    const live = list(db, "Laura panini", "o_paris_1", { qtyAvailable: 4 }); picked(db, me.id, live, "o_paris_1");
    const rid = db.reservations[db.reservations.length - 1].id;
    expect(usual.reorderTargets(db, me)[rid]).toMatchObject({ listingId: live, left: 4 });
  });
});

describe("alerts", () => {
  it("places you follow count only dishes anyone could see (not a hidden vendor, not sold out)", () => {
    const db = db0(); const me = fresh(db);
    list(db, "Laura panini", "o_paris_1");
    db.follows.push({ id: "f_p5", customerId: me.id, vendorId: "v_paris", createdAt: new Date().toISOString() });
    expect(alerts.liveFollows(copy(db), me).map((f) => f.vendorId)).toEqual(["v_paris"]);
    const hidden = copy(db); hidden.vendors.find((v) => v.id === "v_paris")!.hiddenByAdmin = true;
    expect(alerts.liveFollows(hidden, me)).toEqual([]);
    const soldOut = copy(db); for (const l of soldOut.listings.filter((x) => x.vendorId === "v_paris")) l.qtyAvailable = 0;
    expect(alerts.liveFollows(soldOut, me)).toEqual([]);
    expect(alerts.liveFollows(copy(db), fresh(db))).toEqual([]); // someone who follows nobody
  });
  it("a price wait is met when the price is at or under the chosen price, and says what is next when not", async () => {
    const db = db0(); const id = list(db, "Margherita pizza", "o_pita_2", { rescuePrice: 150 });
    await store.resetStore(db);
    const w = (target: number) => ({ id: "w1", kind: "price" as const, label: "Margherita pizza", createdAt: 1, listingId: id, targetPrice: target });
    const hit = await alerts.evaluateWishes(store.read(), store.read().profiles.find((p) => p.id === "u_priya")!, [w(150)]);
    expect(hit.wishes[0]).toMatchObject({ matched: 1, price: { now: 150, target: 150, live: true } });
    const wait = await alerts.evaluateWishes(store.read(), store.read().profiles.find((p) => p.id === "u_priya")!, [w(90)]);
    expect(wait.wishes[0]).toMatchObject({ matched: 0, price: { now: 150, target: 90, live: true } });
    const gone = await alerts.evaluateWishes(store.read(), store.read().profiles.find((p) => p.id === "u_priya")!, [{ ...w(90), listingId: "nope" }]);
    expect(gone.wishes[0].price?.live).toBe(false);
  });
  it("a search wish finds what is on now, using the same search as Explore", async () => {
    const db = db0(); list(db, "Margherita pizza", "o_pita_2", { rescuePrice: 120 });
    await store.resetStore(db);
    const r = await alerts.evaluateWishes(store.read(), store.read().profiles.find((p) => p.id === "u_priya")!, [{ id: "w2", kind: "search", label: "pizza", createdAt: 1, qs: "q=pizza&max=150&km=25" }, { id: "w3", kind: "search", label: "pizza", createdAt: 1, qs: "q=pizza&max=50&km=25" }]);
    expect(r.wishes[0].matched).toBeGreaterThanOrEqual(1); expect(r.wishes[0].hits[0].title).toMatch(/pizza/i);
    expect(r.wishes[1].matched).toBe(0); // nothing that cheap
    expect(r.total).toBeGreaterThanOrEqual(1);
  });
  it("a posted list is cut to its first few before anything is checked", () => {
    expect(wish.cleanWishes(Array.from({ length: 5000 }, (_, i) => ({ id: `i${i}`, kind: "search", label: "x", qs: "q=a", createdAt: 1 }))).length).toBe(wish.MAX_WISHES);
  });
  it("what is stored on a phone or posted is cleaned: only known keys, sane sizes, a limit on how many", () => {
    expect(wish.cleanQs("q=pizza&evil=1&max=150&hood=" + "x".repeat(200))).toBe("q=pizza&max=150");
    expect(wish.cleanWish({ id: "a b", kind: "search", label: "x", qs: "q=a" })).toBeNull();
    expect(wish.cleanWish({ id: "a1", kind: "search", label: "", qs: "q=a", createdAt: 1 })).toBeNull();
    expect(wish.cleanWish({ id: "a1", kind: "search", label: "ok", qs: "evil=1", createdAt: 1 })).toBeNull();
    expect(wish.cleanWish({ id: "a1", kind: "price", label: "ok", listingId: "l_1", targetPrice: 0, createdAt: 1 })).toBeNull();
    expect(wish.cleanWish({ id: "a1", kind: "price", label: "ok", listingId: "l_1", targetPrice: 89.6, createdAt: 1 })).toMatchObject({ targetPrice: 90 });
    expect(wish.cleanWishes(Array.from({ length: 40 }, (_, i) => ({ id: `i${i}`, kind: "search", label: "x", qs: "q=a", createdAt: 1 }))).length).toBe(wish.MAX_WISHES);
    expect(wish.cleanWishes("nope")).toEqual([]);
  });
});

describe("the pickup reminder file", () => {
  const r = { uid: "SAP-123", summary: "Pick up your food at Paris Panini, Indiranagar", description: "Pickup code 4821, order SAP-123.\nWindow 6:00 pm to 8:00 pm.", location: "12th Main, HAL 2nd Stage, Indiranagar, Bengaluru", startMs: Date.UTC(2026, 10, 29, 12, 30), endMs: Date.UTC(2026, 10, 29, 14, 30), alerts: [{ from: "end" as const, minutes: 20 }, { from: "start" as const, minutes: 10 }] };
  it("is a valid calendar event with alerts before the end and before the start", () => {
    const ics = pickupIcs(r, Date.UTC(2026, 10, 29, 9, 0));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true); expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261129T123000Z"); expect(ics).toContain("DTEND:20261129T143000Z"); expect(ics).toContain("DTSTAMP:20261129T090000Z");
    expect(ics).toContain("TRIGGER;RELATED=END:-PT20M"); expect(ics).toContain("TRIGGER:-PT10M");
    expect(ics.match(/BEGIN:VALARM/g)?.length).toBe(2);
  });
  it("never cuts an emoji in half when it folds a long line", () => {
    const ics = pickupIcs({ ...r, summary: "🍕".repeat(40) });
    const lines = ics.split("\r\n"); const joined = lines.reduce((a, l) => a + (l.startsWith(" ") ? l.slice(1) : "\n" + l), "");
    expect(joined).toContain("SUMMARY:" + "🍕".repeat(40)); // unfolding gives back exactly what went in
    for (const line of lines) expect(line).not.toMatch(/[\ud800-\udbff]$/);
  });
  it("escapes commas, semicolons and newlines, and folds long lines at 75 bytes", () => {
    const ics = pickupIcs({ ...r, summary: "a, b; c", description: "x".repeat(200) });
    expect(ics).toContain("SUMMARY:a\\, b\\; c");
    expect(pickupIcs({ ...r, description: "line one\nline two" })).toContain("DESCRIPTION:line one\\nline two");
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
