import { describe, expect, it } from "vitest";
import { store, svc, P, customer, freshListing, ff } from "./p2-harness";
import { todayStats, pastListings } from "@/lib/vendor-today";
import { vendorAnalytics, vendorPayouts } from "@/lib/analytics";
import { customerImpact, cancelReservation } from "@/lib/p1";
import { buildDistributionHistory, distributionCsv, fileDistributionLog } from "@/lib/p2/distribution";
import { listReceipts } from "@/lib/p2/receipts";

/**
 * "When there is an order, everything is updated": one order is followed from the customer's reservation to the vendor's hand-over, and after EVERY step the numbers on every screen that
 * can show it are checked: the four tiles on Today, analytics, payouts, the customer's impact, the city totals, stock, notifications and the order's history; then the same for a
 * donation, from the charity's claim to its distribution log. Nothing here is stored or printed once: each view is worked out from the data again.
 */
const all = () => true;
const V = "v_1";
const snap = async (customerId: string) => {
  const db = store.read(), n = store.now();
  const s = todayStats(db, V, all, n), a = vendorAnalytics(db, V, 7, n), p = vendorPayouts(db, V), i = await svc.impactSummary(), ci = await customerImpact(customerId);
  return { tiles: { live: s.liveListings, units: s.unitsLeft, soon: s.pickupsSoon, collected: s.collectedToday, orders: s.ordersToday }, an: { recovered: a.recovered, sold: a.unitsSold, orders: a.orders }, pay: { gross: p.totals.gross, cash: p.totals.cash, net: p.totals.net },
    city: { totalUnits: i.totalUnits, customerUnits: i.customerUnits, pickups: i.completedPickups }, me: { meals: ci.meals, orders: ci.orders, saved: ci.rupeesSaved } };
};
const codeOf = (reservationId: string) => store.read().reservations.find((r) => r.id === reservationId)!.code!;
const notes = (userId: string) => store.read().notifications.filter((x) => x.userId === userId).map((x) => x.type);

describe("one online order, step by step", () => {
  it("reserve + pay -> ready -> hand over -> the listing ends: every number moves exactly when it should", async () => {
    const owner = P("u_ravi"), c = await customer(1, 3);
    const base0 = await snap(c.id);
    const l = await freshListing({ qty: 10, startMin: 5, endMin: 120, original: 200, rescue: 100 });
    const before = await snap(c.id);
    expect(before.tiles).toEqual({ ...base0.tiles, live: base0.tiles.live + 1, units: base0.tiles.units + 10 }); // publishing adds one live listing and its units; nothing else moves

    // 1. the customer reserves 3 and pays online
    const h = await svc.reserve(c, { listingId: l.id, qty: 3, method: "online" }); if (h.kind !== "hold") throw new Error("hold expected");
    await svc.confirmOnlinePayment({ holdId: h.holdId, gatewayPaymentId: "pay_x", eventId: "evt_x" });
    const r = store.read().reservations.find((x) => x.listingId === l.id && x.customerId === c.id)!;
    expect(r.status).toBe("Reserved"); expect(r.amount).toBe(300);
    const s1 = await snap(c.id);
    expect(s1.tiles).toEqual({ ...before.tiles, units: before.tiles.units - 3, soon: before.tiles.soon + 1 }); // stock down 3, one pickup coming, no money yet
    expect(s1.an).toEqual(before.an); expect(s1.pay).toEqual(before.pay); expect(s1.me).toEqual(before.me); expect(s1.city.customerUnits).toBe(before.city.customerUnits);
    expect(notes(c.id)).toContain("order_confirmed"); expect(store.read().notifications.some((x) => x.userId === "u_ravi" && x.type === "new_order")).toBe(true);
    expect(store.read().payments.find((x) => x.reservationId === r.id)).toMatchObject({ status: "Test Payment Successful", amount: 300 });

    // 2. the restaurant marks it ready
    await svc.markReady(owner, r.id);
    expect(store.read().reservations.find((x) => x.id === r.id)!.status).toBe("Ready"); expect(notes(c.id)).toContain("order_ready");
    expect((await snap(c.id)).tiles.soon).toBe(before.tiles.soon + 1);

    // 3. the pickup window opens and the owner hands it over with the customer's code
    await ff(6);
    await svc.handover(owner, { code: codeOf(r.id) });
    const picked = store.read().reservations.find((x) => x.id === r.id)!; expect(picked.status).toBe("Picked up"); expect(picked.pickedUpAt).toBeTruthy();
    const s2 = await snap(c.id);
    expect(s2.tiles).toEqual({ ...before.tiles, units: before.tiles.units - 3, soon: before.tiles.soon, collected: before.tiles.collected + 300, orders: before.tiles.orders + 1 }); // Today: the money lands, the pickup is no longer waiting
    expect(s2.an).toEqual({ recovered: before.an.recovered + 300, sold: before.an.sold + 3, orders: before.an.orders + 1 }); // analytics
    expect(s2.pay).toEqual({ gross: before.pay.gross + 300, cash: before.pay.cash, net: before.pay.net + 270 });             // payouts (10% fee)
    expect(s2.city).toEqual({ totalUnits: before.city.totalUnits + 3, customerUnits: before.city.customerUnits + 3, pickups: before.city.pickups + 1 }); // city totals
    expect(s2.me).toEqual({ meals: before.me.meals + 3, orders: before.me.orders + 1, saved: before.me.saved + 300 });      // the customer's own impact (3 x (200 - 100))
    expect(store.read().payments.find((x) => x.reservationId === r.id)!.status).toBe("Test Payment Successful");
    expect(store.read().reservationEvents.filter((e) => e.reservationId === r.id).map((e) => e.to)).toEqual(expect.arrayContaining(["Reserved", "Ready", "Picked up"])); // the order's history
    expect(store.read().impact.some((e) => e.source === "customer_pickup" && e.refId === r.id && e.units === 3)).toBe(true);
    // the code cannot be used twice
    await expect(svc.handover(owner, { code: codeOf(r.id) })).rejects.toBeTruthy();

    // 4. the window ends: the listing leaves Today and shows up in Past listings with what happened
    await ff(130);
    const db = store.read(), n = store.now();
    expect(todayStats(db, V, all, n).live.some((x) => x.id === l.id)).toBe(false); // it has left Today
    expect(pastListings(db, V, all, n, { range: 7 }).rows.find((x) => x.listing.id === l.id)).toBeTruthy();
    const past = pastListings(db, V, all, n, { range: 7 }).rows.find((x) => x.listing.id === l.id)!;
    expect(past).toBeTruthy(); expect(past).toMatchObject({ sold: 3, collected: 300 });
    expect(db.listings.find((x) => x.id === l.id)!.status).toBe("Expired");
  });

  it("a pay-at-pickup order moves cash (not online money) in payouts, and a cancelled order moves nothing", async () => {
    const owner = P("u_ravi"), c = await customer(2, 3);
    const l = await freshListing({ qty: 6, startMin: 5, endMin: 90, original: 200, rescue: 100 });
    const before = await snap(c.id);
    const res = await svc.reserve(c, { listingId: l.id, qty: 2, method: "pay_at_pickup" }); if (res.kind !== "reservation") throw new Error("reservation expected");
    expect((await snap(c.id)).tiles).toMatchObject({ units: before.tiles.units - 2, soon: before.tiles.soon + 1, collected: before.tiles.collected });
    await ff(6); await svc.handover(owner, { code: codeOf(res.reservationId) });
    const s = await snap(c.id);
    expect(s.tiles).toMatchObject({ units: before.tiles.units - 2, soon: before.tiles.soon, collected: before.tiles.collected + 200, orders: before.tiles.orders + 1 }); expect(s.an.recovered).toBe(before.an.recovered + 200);
    expect(s.pay.cash).toBe(before.pay.cash + 200); expect(s.pay.gross).toBe(before.pay.gross); // cash the vendor collected himself is shown apart from online money
    expect(store.read().payments.find((x) => x.reservationId === res.reservationId)!.status).toBe("Paid at Pickup");
    // a second order that the customer cancels returns its stock and changes no money
    const r2 = await svc.reserve(c, { listingId: l.id, qty: 1, method: "pay_at_pickup" }); if (r2.kind !== "reservation") throw new Error("reservation expected");
    expect((await snap(c.id)).tiles.units).toBe(before.tiles.units - 3);
    await cancelReservation(c, r2.reservationId);
    const s3 = await snap(c.id); expect(s3.tiles).toMatchObject({ units: before.tiles.units - 2, soon: before.tiles.soon, collected: before.tiles.collected + 200, orders: before.tiles.orders + 1 }); expect(s3.an).toEqual(s.an); expect(s3.pay).toEqual(s.pay);
  });
});

describe("one donation, step by step", () => {
  it("donation-only listing -> charity claims -> owner verifies -> receipt, city totals and the charity's distribution log all follow", async () => {
    const owner = P("u_ravi"), ngo = P("u_joseph");
    const city0 = await svc.impactSummary(), live0 = todayStats(store.read(), V, all, store.now()).liveListings;
    const l = await freshListing({ qty: 8, startMin: 1, endMin: 120, extra: { donationOnly: true, originalPrice: 0, rescuePrice: 0, safeUntil: new Date(store.now() + 6 * 3600_000).toISOString() } });
    const batch = store.read().donationBatches.find((b) => b.listingId === l.id)!;
    expect(batch).toMatchObject({ status: "Open", qty: 8 });
    expect(todayStats(store.read(), V, all, store.now()).liveListings).toBe(live0); // a donation is not a live listing for customers
    const ngoId = store.read().ngos.find((n) => n.ownerId === ngo.id)!.id;
    expect(buildDistributionHistory(store.read(), ngoId).totals).toEqual({ logged: 0, servings: 0, people: 0, places: 0 });

    await svc.claimBatch(ngo, batch.id);
    const claimed = store.read().donationBatches.find((b) => b.id === batch.id)!; expect(claimed.status).toBe("Claimed"); expect(claimed.claimedByNgoId).toBe(ngoId);
    await svc.donationHandover(owner, batch.id, claimed.collectionCode!);
    expect(store.read().donationBatches.find((b) => b.id === batch.id)!.status).toBe("Collected");
    const city1 = await svc.impactSummary();
    expect(city1.ngoUnits).toBe(city0.ngoUnits + 8); expect(city1.completedCollections).toBe(city0.completedCollections + 1); expect(city1.totalUnits).toBe(city0.totalUnits + 8);
    expect((await listReceipts(ngo)).some((r) => r.batchId === batch.id && r.qty === 8)).toBe(true); expect((await listReceipts(owner)).some((r) => r.batchId === batch.id)).toBe(true);
    expect(vendorAnalytics(store.read(), V, 7, store.now()).unitsDonated).toBeGreaterThanOrEqual(8);

    // it is waiting to be logged; the charity logs it; the history, the totals and the vendor's summary all follow
    const mid = buildDistributionHistory(store.read(), ngoId);
    expect(mid.pending.map((p) => p.batchId)).toContain(batch.id); expect(mid.totals.logged).toBe(0);
    await fileDistributionLog(ngo, batch.id, { servings: 20, beneficiaries: 15, centreName: "Hope Shelter dining hall", notes: "Served at dinner." });
    const after = buildDistributionHistory(store.read(), ngoId);
    expect(after.pending.map((p) => p.batchId)).not.toContain(batch.id);
    expect(after.totals).toEqual({ logged: 1, servings: 20, people: 15, places: 1 });
    expect(after.rows[0]).toMatchObject({ ref: batch.ref, qty: 8, servings: 20, beneficiaries: 15, centreName: "Hope Shelter dining hall" });
    expect(store.read().notifications.some((x) => x.userId === "u_ravi" && /served|Served/.test(JSON.stringify(x)))).toBe(true); // the vendor is told
    const csv = distributionCsv(after.rows); expect(csv.split("\r\n")[0]).toContain("People reached"); expect(csv).toContain("Hope Shelter dining hall"); expect(csv.split("\r\n").filter(Boolean)).toHaveLength(2);
    await expect(fileDistributionLog(ngo, batch.id, { servings: 1, beneficiaries: 1, centreName: "again" })).rejects.toMatchObject({ code: "already_logged" }); // only once
    // a second logged donation adds up
    const l2 = await freshListing({ qty: 4, startMin: 1, endMin: 120, extra: { donationOnly: true, originalPrice: 0, rescuePrice: 0, safeUntil: new Date(store.now() + 6 * 3600_000).toISOString() } });
    const b2 = store.read().donationBatches.find((b) => b.listingId === l2.id)!; await svc.claimBatch(ngo, b2.id); await svc.donationHandover(owner, b2.id, store.read().donationBatches.find((b) => b.id === b2.id)!.collectionCode!);
    await fileDistributionLog(ngo, b2.id, { servings: 4, beneficiaries: 0, centreName: "hope shelter dining hall" });
    expect(buildDistributionHistory(store.read(), ngoId).totals).toEqual({ logged: 2, servings: 24, people: 15, places: 1 }); // (the same place in other capitals is still one place)
    // dates filter the history by the day it was logged (Bengaluru time)
    expect(buildDistributionHistory(store.read(), ngoId, { from: "2000-01-01", to: "2000-01-02" }).rows).toHaveLength(0);
    expect(() => buildDistributionHistory(store.read(), ngoId, { from: "not-a-date" })).toThrow();
  });
});
