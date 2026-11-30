import { describe, expect, it } from "vitest";
import { dayStartIst, isLiveListing, pastListings, todayStats, parsePastFilter, parsePastRange } from "@/lib/vendor-today";
import { buildSeed } from "@/lib/seed";
import type { DB, Listing, Reservation } from "@/lib/types";

const IST = 5.5 * 3600_000, H = 3600_000, M = 60_000;
const at = (iso: string) => Date.parse(iso);
const base = (): DB => { const d = buildSeed(at("2026-11-30T06:00:00Z")); d.listings = []; d.reservations = []; d.donationBatches = []; return d; };
const V = "v_1", O = "o_1";
const listing = (id: string, over: Partial<Listing>): Listing => ({ id, vendorId: V, outletId: O, title: id, description: "", category: "Bakery", imageIsRepresentative: true, surpriseBag: false, originalPrice: 100, rescuePrice: 50, qtyTotal: 10, qtyAvailable: 10, diet: "Vegetarian", allergens: [], preparedAt: "2026-11-30T00:00:00Z", safeUntil: "2026-12-01T00:00:00Z", safetyDeclaration: { accepted: true, acceptedAt: "2026-11-30T00:00:00Z", byUserId: "u" }, windowStart: "2026-11-30T05:00:00Z", windowEnd: "2026-11-30T09:00:00Z", donateRest: false, status: "Live", createdAt: "2026-11-30T00:00:00Z", updatedAt: "2026-11-30T00:00:00Z", ...over } as Listing);
const order = (id: string, listingId: string, over: Partial<Reservation>): Reservation => ({ id, ref: "SAP-" + id, listingId, vendorId: V, outletId: O, customerId: "u_priya", qty: 1, unitPrice: 50, amount: 50, method: "online", status: "Reserved", createdAt: "2026-11-30T05:00:00Z", ...over } as Reservation);
const all = () => true;

describe("the Bengaluru day", () => {
  it("starts at 18:30 UTC the evening before", () => {
    expect(new Date(dayStartIst(at("2026-11-30T06:00:00Z"))).toISOString()).toBe("2026-11-29T18:30:00.000Z");
    expect(new Date(dayStartIst(at("2026-11-29T18:29:59Z"))).toISOString()).toBe("2026-11-28T18:30:00.000Z"); // 23:59:59 IST is still the 29th
    expect(new Date(dayStartIst(at("2026-11-29T18:30:00Z"))).toISOString()).toBe("2026-11-29T18:30:00.000Z"); // 00:00:00 IST starts the 30th
    expect(IST).toBe(19_800_000);
  });
});

describe("the four tiles at the top of Today", () => {
  const now = at("2026-11-30T06:00:00Z"); // 11:30 am in Bengaluru
  it("counts live listings and their units, not paused, sold-out, ended or other restaurants' ones", () => {
    const db = base();
    db.listings = [listing("a", { qtyAvailable: 4 }), listing("b", { qtyAvailable: 6 }), listing("p", { status: "Paused" }), listing("s", { status: "Sold Out", qtyAvailable: 0 }), listing("e", { status: "Expired" }), listing("late", { windowEnd: "2026-11-30T05:59:00Z" }), listing("o", { vendorId: "v_2", outletId: "o_2" })];
    const s = todayStats(db, V, all, now);
    expect(s.liveListings).toBe(2); expect(s.unitsLeft).toBe(10);
  });
  it("respects the outlet the vendor is looking at", () => {
    const db = base(); db.listings = [listing("a", { outletId: "o_1", qtyAvailable: 3 }), listing("b", { outletId: "o_1b", qtyAvailable: 7 })];
    expect(todayStats(db, V, (o) => o === "o_1", now).unitsLeft).toBe(3);
    expect(todayStats(db, V, all, now).unitsLeft).toBe(10);
  });
  it("pickups in the next 30 minutes: waiting orders whose window is open or opens within 30 minutes", () => {
    const db = base();
    db.listings = [listing("open", { windowStart: "2026-11-30T05:00:00Z", windowEnd: "2026-11-30T08:00:00Z" }), listing("soon", { windowStart: "2026-11-30T06:20:00Z", windowEnd: "2026-11-30T08:00:00Z" }), listing("later", { windowStart: "2026-11-30T06:45:00Z", windowEnd: "2026-11-30T08:00:00Z" }), listing("over", { windowStart: "2026-11-30T03:00:00Z", windowEnd: "2026-11-30T05:30:00Z" })];
    db.reservations = [order("1", "open", {}), order("2", "open", { status: "Ready" }), order("3", "soon", {}), order("4", "later", {}), order("5", "over", {}), order("6", "open", { status: "Picked up", pickedUpAt: "2026-11-30T05:30:00Z" }), order("7", "open", { status: "Cancelled" })];
    expect(todayStats(db, V, all, now).pickupsSoon).toBe(3);
  });
  it("Collected today is the money of orders handed over since midnight Bengaluru time (not the last 12 hours)", () => {
    const db = base(); db.listings = [listing("a", {})];
    db.reservations = [
      order("1", "a", { status: "Picked up", amount: 150, qty: 3, pickedUpAt: "2026-11-30T05:00:00Z" }),   // 10:30 am today
      order("2", "a", { status: "Picked up", amount: 90, qty: 2, pickedUpAt: "2026-11-29T18:31:00Z" }),   // 00:01 am today
      order("3", "a", { status: "Picked up", amount: 500, qty: 5, pickedUpAt: "2026-11-29T18:29:00Z" }),  // 11:59 pm yesterday, only 6.5 hours ago
      order("4", "a", { status: "Picked up", amount: 70, pickedUpAt: "2026-11-29T05:00:00Z" }),           // yesterday
      order("5", "a", { status: "Ready", amount: 999 }), order("6", "a", { status: "Cancelled", amount: 999 }), order("7", "a", { status: "No-show", amount: 999 }),
      order("8", "a", { status: "Picked up", amount: 123, outletId: "o_1b", pickedUpAt: "2026-11-30T05:30:00Z" }),
    ];
    const all2 = todayStats(db, V, all, now); expect(all2.collectedToday).toBe(150 + 90 + 123); expect(all2.ordersToday).toBe(3); expect(all2.unitsToday).toBe(3 + 2 + 1);
    const one = todayStats(db, V, (o) => o === "o_1", now); expect(one.collectedToday).toBe(240); expect(one.ordersToday).toBe(2);
  });
  it("changes the moment an order changes: a new order, then ready, then handed over", () => {
    const db = base(); db.listings = [listing("a", { qtyAvailable: 10 })];
    expect(todayStats(db, V, all, now)).toMatchObject({ pickupsSoon: 0, collectedToday: 0 });
    const r = order("1", "a", { amount: 50 }); db.reservations.push(r); db.listings[0].qtyAvailable = 9;
    expect(todayStats(db, V, all, now)).toMatchObject({ pickupsSoon: 1, unitsLeft: 9, collectedToday: 0 });
    r.status = "Ready"; expect(todayStats(db, V, all, now).pickupsSoon).toBe(1);
    r.status = "Picked up"; r.pickedUpAt = "2026-11-30T05:59:00Z";
    expect(todayStats(db, V, all, now)).toMatchObject({ pickupsSoon: 0, collectedToday: 50, ordersToday: 1 });
    expect(todayStats(db, V, all, at("2026-11-30T18:31:00Z")).collectedToday).toBe(0); // the next Bengaluru day starts again from zero
  });
  it("a live listing past its window is not live even before the sweep marks it Expired", () => {
    expect(isLiveListing({ status: "Live", windowEnd: "2026-11-30T05:59:00Z" }, now)).toBe(false);
    expect(isLiveListing({ status: "Live", windowEnd: "2026-11-30T06:01:00Z" }, now)).toBe(true);
    expect(isLiveListing({ status: "Paused", windowEnd: "2026-11-30T09:00:00Z" }, now)).toBe(false);
  });
});

describe("Past listings", () => {
  const now = at("2026-11-30T06:00:00Z");
  const world = () => {
    const db = base();
    db.listings = [
      listing("live", {}),
      listing("ended", { status: "Expired", windowEnd: "2026-11-29T20:00:00Z", title: "Ended bread" }),
      listing("sold", { status: "Sold Out", qtyAvailable: 0, windowEnd: "2026-11-30T08:00:00Z" }),
      listing("paused", { status: "Paused", windowEnd: "2026-11-30T09:00:00Z" }),
      listing("cancel", { status: "Cancelled", windowEnd: "2026-11-28T09:00:00Z" }),
      listing("old", { status: "Expired", windowEnd: "2026-08-01T09:00:00Z" }),
      listing("other", { vendorId: "v_2", outletId: "o_2", status: "Expired", windowEnd: "2026-11-29T20:00:00Z" }),
    ];
    db.reservations = [order("1", "ended", { status: "Picked up", qty: 3, amount: 150, pickedUpAt: "2026-11-29T19:00:00Z" }), order("2", "ended", { status: "Picked up", qty: 1, amount: 50, pickedUpAt: "2026-11-29T19:10:00Z" }), order("3", "ended", { status: "No-show" }), order("4", "ended", { status: "Cancelled" })];
    db.donationBatches = [{ id: "d", ref: "DON-1", listingId: "ended", vendorId: V, outletId: O, qty: 4, title: "x", diet: "Vegetarian", allergens: [], preparedAt: "", collectBy: "", status: "Collected", createdAt: "" } as never];
    return db;
  };
  it("lists everything that is not live, with what happened, newest first, and never the live one or another restaurant's", () => {
    const p = pastListings(world(), V, all, now, { range: 90 });
    expect(p.rows.map((r) => r.listing.id)).toEqual(["paused", "sold", "ended", "cancel"]); // (the 4-month-old one is outside 90 days)
    expect(p.counts).toEqual({ all: 4, ended: 1, soldout: 1, paused: 1, cancelled: 1 });
    const ended = p.rows.find((r) => r.listing.id === "ended")!;
    expect(ended).toMatchObject({ sold: 4, collected: 200, missed: 2, donated: 4 });
    expect(p.totals).toEqual({ sold: 4, collected: 200, donated: 4 });
  });
  it("filters by status and by range, and 'all time' includes the old one", () => {
    const db = world();
    expect(pastListings(db, V, all, now, { filter: "soldout", range: 90 }).rows.map((r) => r.listing.id)).toEqual(["sold"]);
    expect(pastListings(db, V, all, now, { filter: "ended", range: 7 }).rows.map((r) => r.listing.id)).toEqual(["ended"]);
    expect(pastListings(db, V, all, now, { range: 7 }).rows.map((r) => r.listing.id)).toEqual(["paused", "sold", "ended", "cancel"]); // (the August one is outside 7 and 90 days)
    expect(pastListings(db, V, all, now, { range: 1 as never }).rows.map((r) => r.listing.id)).toEqual(["paused", "sold", "ended"]); // (the 28th is more than a day back)
    expect(pastListings(db, V, all, now, { range: 0 }).total).toBe(5);
  });
  it("pages after 25 and clamps a page that is too high", () => {
    const db = base(); db.listings = Array.from({ length: 60 }, (_, i) => listing("l" + i, { status: "Expired", windowEnd: new Date(at("2026-11-29T00:00:00Z") - i * H).toISOString() }));
    const p1 = pastListings(db, V, all, now, { range: 90 }), p3 = pastListings(db, V, all, now, { range: 90, page: 3 }), p9 = pastListings(db, V, all, now, { range: 90, page: 9 });
    expect(p1.rows).toHaveLength(25); expect(p1.pages).toBe(3); expect(p3.rows).toHaveLength(10); expect(p9.page).toBe(3);
  });
  it("reads its options from the address safely", () => {
    expect(parsePastFilter("nonsense")).toBe("all"); expect(parsePastFilter("soldout")).toBe("soldout");
    expect(parsePastRange("7")).toBe(7); expect(parsePastRange("all")).toBe(0); expect(parsePastRange("x")).toBe(30);
  });
});
