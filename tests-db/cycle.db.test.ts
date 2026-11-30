import "./scratch-env";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createScratch } from "../scripts/db-scratch";
import { buildSeed } from "../lib/seed";
import { now, readDb, resetStore } from "../lib/store";
import { closePool } from "../lib/pg/db";
import { toUuid } from "../lib/pg/uuid";
import * as svc from "../lib/services";
import { cancelReservation, customerImpact } from "../lib/p1";
import { pgOrderSecrets } from "../lib/pg/flow";
import { todayStats, pastListings } from "../lib/vendor-today";
import { vendorAnalytics, vendorPayouts } from "../lib/analytics";
import { buildDistributionHistory, distributionCsv, fileDistributionLog } from "../lib/p2/distribution";
import { listReceipts } from "../lib/p2/receipts";
import type { Profile } from "../lib/types";

/**
 * The same "everything follows an order" check as tests/order-cycle-everywhere.test.ts, but on REAL Postgres (the throw-away schema copy sap_scratch, never the real data), where an
 * order goes through the database's own functions (reserve, pay, hand over) instead of the demo store's. After every step the numbers on every screen are checked.
 */
const all = () => true;
const V = toUuid("v_1");
const iso = (ms: number) => new Date(ms).toISOString();
const person = async (id: string) => (await readDb()).profiles.find((p) => p.id === toUuid(id)) as Profile;
beforeAll(async () => { await createScratch(false); await resetStore(buildSeed(Date.now())); });
afterAll(async () => { await closePool(); });

const snap = async (customerId: string) => {
  const db = await readDb(), n = now(db);
  const s = todayStats(db, V, all, n), a = vendorAnalytics(db, V, 7, n), p = vendorPayouts(db, V), i = await svc.impactSummary(), ci = await customerImpact(customerId);
  return { tiles: { live: s.liveListings, units: s.unitsLeft, soon: s.pickupsSoon, collected: s.collectedToday, orders: s.ordersToday }, an: { recovered: a.recovered, sold: a.unitsSold, orders: a.orders }, pay: { gross: p.totals.gross, cash: p.totals.cash, net: p.totals.net },
    city: { totalUnits: i.totalUnits, customerUnits: i.customerUnits, pickups: i.completedPickups }, me: { meals: ci.meals, orders: ci.orders, saved: ci.rupeesSaved } };
};
const list = async (owner: Profile, o: { qty: number; startMin: number; endMin: number; original: number; rescue: number; extra?: Record<string, unknown> }) => {
  const n = now(await readDb());
  return svc.createListing(owner, { title: "Cycle Box", category: "Bakery", diet: "Vegetarian", originalPrice: o.original, rescuePrice: o.rescue, qty: o.qty, preparedAt: iso(n - 30 * 60_000), windowStart: iso(n + o.startMin * 60_000), windowEnd: iso(n + o.endMin * 60_000), donateRest: false, safetyDeclaration: true, ...(o.extra ?? {}) } as Parameters<typeof svc.createListing>[1]);
};
const notes = async (userId: string) => (await readDb()).notifications.filter((x) => x.userId === toUuid(userId)).map((x) => x.type);

describe("an order and a donation on Postgres: everything follows", () => {
  it("online order: reserve + pay -> ready -> hand over -> the listing ends", async () => {
    const owner = await person("u_ravi"), c = await person("u_priya"), admin = await person("u_admin");
    const base0 = await snap(c.id);
    const l = await list(owner, { qty: 10, startMin: 5, endMin: 120, original: 200, rescue: 100 });
    const before = await snap(c.id);
    expect(before.tiles).toEqual({ ...base0.tiles, live: base0.tiles.live + 1, units: base0.tiles.units + 10 });

    const h = await svc.reserve(c, { listingId: l.id, qty: 3, method: "online" }); if (h.kind !== "hold") throw new Error("hold expected");
    await svc.confirmOnlinePayment({ holdId: h.holdId, gatewayPaymentId: "pay_cycle", eventId: "evt_cycle_1", actorId: c.id });
    const r = (await readDb()).reservations.find((x) => x.listingId === l.id && x.customerId === c.id)!;
    expect(r.status).toBe("Reserved"); expect(r.amount).toBe(300);
    const s1 = await snap(c.id);
    expect(s1.tiles).toEqual({ ...before.tiles, units: before.tiles.units - 3, soon: before.tiles.soon + 1 });
    expect(s1.an).toEqual(before.an); expect(s1.pay).toEqual(before.pay); expect(s1.me).toEqual(before.me);
    expect(await notes("u_priya")).toContain("order_confirmed"); expect(await notes("u_ravi")).toContain("new_order");
    expect((await readDb()).payments.find((x) => x.reservationId === r.id)).toMatchObject({ status: "Test Payment Successful", amount: 300 });

    await svc.markReady(owner, r.id);
    expect((await readDb()).reservations.find((x) => x.id === r.id)!.status).toBe("Ready"); expect(await notes("u_priya")).toContain("order_ready");

    await svc.fastForward(admin, 6);
    const secrets = await pgOrderSecrets(c.id, r.id); expect(secrets?.code).toMatch(/^\d{4}$/);
    const mid = await snap(c.id); // (6 minutes later other orders may have entered the 30-minute window: compare with this)
    await svc.handover(owner, { code: secrets!.code });
    const s2 = await snap(c.id), db2 = await readDb();
    expect(db2.reservations.find((x) => x.id === r.id)).toMatchObject({ status: "Picked up" });
    expect(s2.tiles).toEqual({ ...before.tiles, units: before.tiles.units - 3, soon: mid.tiles.soon - 1, collected: before.tiles.collected + 300, orders: before.tiles.orders + 1 });
    expect(s2.an).toEqual({ recovered: before.an.recovered + 300, sold: before.an.sold + 3, orders: before.an.orders + 1 });
    expect(s2.pay).toEqual({ gross: before.pay.gross + 300, cash: before.pay.cash, net: before.pay.net + 270 });
    expect(s2.city).toEqual({ totalUnits: before.city.totalUnits + 3, customerUnits: before.city.customerUnits + 3, pickups: before.city.pickups + 1 });
    expect(s2.me).toEqual({ meals: before.me.meals + 3, orders: before.me.orders + 1, saved: before.me.saved + 300 });
    expect(db2.impact.some((e) => e.source === "customer_pickup" && e.refId === r.id && e.units === 3)).toBe(true);
    expect(db2.reservationEvents.filter((e) => e.reservationId === r.id).map((e) => e.to)).toEqual(expect.arrayContaining(["Reserved", "Ready", "Picked up"]));
    await expect(svc.handover(owner, { code: secrets!.code })).rejects.toBeTruthy(); // the code works once

    await svc.fastForward(admin, 130);
    const db3 = await readDb(), n3 = now(db3);
    expect(todayStats(db3, V, all, n3).live.some((x) => x.id === l.id)).toBe(false);
    expect(pastListings(db3, V, all, n3, { range: 7 }).rows.find((x) => x.listing.id === l.id)).toMatchObject({ sold: 3, collected: 300 });
    expect(db3.listings.find((x) => x.id === l.id)!.status).toBe("Expired");
  });

  it("pay-at-pickup moves cash, a cancelled order moves nothing", async () => {
    const owner = await person("u_ravi"), c = await person("u_priya"), admin = await person("u_admin");
    const l = await list(owner, { qty: 6, startMin: 5, endMin: 90, original: 200, rescue: 100 });
    const before = await snap(c.id);
    const res = await svc.reserve(c, { listingId: l.id, qty: 2, method: "pay_at_pickup" }); if (res.kind !== "reservation") throw new Error("reservation expected");
    expect((await snap(c.id)).tiles).toMatchObject({ units: before.tiles.units - 2, soon: before.tiles.soon + 1 });
    await svc.fastForward(admin, 6);
    const code = (await pgOrderSecrets(c.id, res.reservationId))!.code; const mid = await snap(c.id); await svc.handover(owner, { code });
    const s = await snap(c.id);
    expect(s.tiles).toMatchObject({ units: before.tiles.units - 2, soon: mid.tiles.soon - 1, collected: before.tiles.collected + 200, orders: before.tiles.orders + 1 });
    expect(s.pay.cash).toBe(before.pay.cash + 200); expect(s.pay.gross).toBe(before.pay.gross);
    expect((await readDb()).payments.find((x) => x.reservationId === res.reservationId)!.status).toBe("Paid at Pickup");
    const r2 = await svc.reserve(c, { listingId: l.id, qty: 1, method: "pay_at_pickup" }); if (r2.kind !== "reservation") throw new Error("reservation expected");
    expect((await snap(c.id)).tiles.units).toBe(before.tiles.units - 3);
    await cancelReservation(c, r2.reservationId);
    const s3 = await snap(c.id); expect(s3.tiles).toMatchObject({ units: before.tiles.units - 2, soon: s.tiles.soon, collected: before.tiles.collected + 200, orders: before.tiles.orders + 1 }); expect(s3.an).toEqual(s.an); expect(s3.pay).toEqual(s.pay);
  });

  it("donation-only (no price) -> charity claims -> owner verifies -> receipt, totals and distribution log", async () => {
    const owner = await person("u_ravi"), ngo = await person("u_joseph");
    const city0 = await svc.impactSummary();
    const safe = iso(now(await readDb()) + 6 * 3600_000);
    const l = await list(owner, { qty: 8, startMin: 1, endMin: 120, original: 0, rescue: 0, extra: { donationOnly: true, safeUntil: safe } }); // price-less: what the Quick list form sends (migration 0014)
    const db = await readDb(), ngoId = db.ngos.find((n) => n.ownerId === ngo.id)!.id;
    const batch = db.donationBatches.find((b) => b.listingId === l.id)!; expect(batch).toMatchObject({ status: "Open", qty: 8 });
    expect(buildDistributionHistory(db, ngoId).totals).toEqual({ logged: 0, servings: 0, people: 0, places: 0 });
    await svc.claimBatch(ngo, batch.id);
    const claimed = (await readDb()).donationBatches.find((b) => b.id === batch.id)!; expect(claimed.status).toBe("Claimed");
    await svc.donationHandover(owner, batch.id, claimed.collectionCode!);
    const city1 = await svc.impactSummary();
    expect(city1.ngoUnits).toBe(city0.ngoUnits + 8); expect(city1.completedCollections).toBe(city0.completedCollections + 1); expect(city1.totalUnits).toBe(city0.totalUnits + 8);
    expect((await listReceipts(ngo)).some((r) => r.batchId === batch.id && r.qty === 8)).toBe(true);
    expect(buildDistributionHistory(await readDb(), ngoId).pending.map((p) => p.batchId)).toContain(batch.id);
    await fileDistributionLog(ngo, batch.id, { servings: 20, beneficiaries: 15, centreName: "Hope Shelter dining hall", notes: "Served at dinner." });
    const after = buildDistributionHistory(await readDb(), ngoId);
    expect(after.pending.map((p) => p.batchId)).not.toContain(batch.id);
    expect(after.totals).toEqual({ logged: 1, servings: 20, people: 15, places: 1 });
    expect(after.rows[0]).toMatchObject({ ref: batch.ref, qty: 8, servings: 20, beneficiaries: 15, centreName: "Hope Shelter dining hall", notes: "Served at dinner." });
    expect(distributionCsv(after.rows)).toContain("Hope Shelter dining hall");
    await expect(fileDistributionLog(ngo, batch.id, { servings: 1, beneficiaries: 1, centreName: "again" })).rejects.toMatchObject({ code: "already_logged" });
  });
});
