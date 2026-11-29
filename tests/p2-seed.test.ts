import { describe, expect, it } from "vitest";
import { store, svc, P, ff } from "./p2-harness";
const mod = await import("@/lib/p2/moderation");
const cr = await import("@/lib/p2/credits");
const pr = await import("@/lib/p2/priority");
const org = await import("@/lib/p2/org");
const rc = await import("@/lib/p2/receipts");
const { checkCatalog } = await import("@/lib/i18n/check");
import en from "@/lib/i18n/messages/en.json";
import hi from "@/lib/i18n/messages/hi.json";
import kn from "@/lib/i18n/messages/kn.json";

describe("P2 demo seed", () => {
  it("2 organizations, 3 outlets, mixed staff", () => {
    const db = store.read();
    const orgs = new Set(db.memberships.filter((m) => m.role !== "owner" && ["v_1", "v_2"].includes(m.vendorId)).map((m) => m.vendorId));
    expect([...orgs].sort()).toEqual(["v_1", "v_2"]);
    expect(db.outlets.filter((o) => o.vendorId === "v_1")).toHaveLength(2);
    expect(db.outlets.filter((o) => o.vendorId === "v_2")).toHaveLength(1);
    expect(db.memberships.filter((m) => m.role === "manager")).toHaveLength(1);
    expect(db.memberships.filter((m) => m.role === "staff")).toHaveLength(3);
    expect(db.invites.filter((i) => !i.acceptedAt && !i.revokedAt)).toHaveLength(1);
  });

  it("seeded staff are confined to their own outlet", async () => {
    const db = store.read();
    expect(org.vendorCtx(db, P("u_staff2")).outletId).toBe("o_1b");
    expect(org.vendorCtx(db, P("u_staff1")).outletId).toBe("o_1");
    expect(org.vendorCtx(db, P("u_mgr1")).outletId).toBeUndefined();
    const o1Order = db.reservations.find((r) => r.outletId === "o_1" && (r.status === "Reserved" || r.status === "Ready"));
    if (o1Order) await expect(svc.markReady(P("u_staff2"), o1Order.id)).rejects.toMatchObject({ code: "not_found" });
  });

  it("10 referrals across every state, with a ledger that adds up", () => {
    const db = store.read();
    expect(db.referrals).toHaveLength(10);
    expect(new Set(db.referrals.map((r) => r.status))).toEqual(new Set(["pending", "rewarded", "rejected"]));
    for (const r of db.referrals.filter((x) => x.status === "rewarded")) expect(db.creditLedger.filter((e) => e.refId === r.id && e.type === "earned")).toHaveLength(2);
    for (const e of db.creditLedger.filter((x) => x.type === "earned")) expect(e.remaining).toBeLessThanOrEqual(e.amount);
    for (const u of new Set(db.creditLedger.map((e) => e.userId))) expect(cr.creditBalance(db, u, store.now())).toBeGreaterThanOrEqual(0);
    expect(cr.creditBalance(db, "u_priya", store.now())).toBe(60); // 100 earned, 40 spent
    expect(cr.creditBalance(db, "u_kiran", store.now())).toBe(50); // one lot expired, one live
    expect(db.creditLedger.some((e) => e.type === "expired")).toBe(true);
  });

  it("price-step listings, one already applied", () => {
    const db = store.read();
    expect(new Set(db.priceSteps.map((s) => s.listingId)).size).toBeGreaterThanOrEqual(3);
    expect(db.priceSteps.some((s) => s.appliedAt)).toBe(true);
  });

  it("the charity side starts at zero: no donations, priority offers, receipts, distribution logs, deliveries or collections in the impact numbers", async () => {
    const db = store.read();
    expect(db.donationBatches).toHaveLength(0);
    expect(db.receipts).toHaveLength(0);
    expect(db.distributionLogs).toHaveLength(0);
    expect(db.deliveryRequests).toHaveLength(0);
    expect(db.impact.filter((e) => e.source === "ngo_collection")).toHaveLength(0);
    expect(db.listings.some((l) => l.publicVisibleAt)).toBe(false); // no priority window
    for (const n of db.ngos) expect(pr.priorityOffersFor(db, n, store.now())).toHaveLength(0);
    expect(db.notifications.some((x) => x.type === "priority_listing")).toBe(false);
    const sum = await svc.impactSummary();
    expect(sum.ngoUnits).toBe(0);
    expect(sum.completedCollections).toBe(0);
    expect((await rc.listReceipts(P("u_ravi"))).length).toBe(0);
    expect(db.ngos.length).toBeGreaterThanOrEqual(4); // the charity accounts themselves stay, so a charity can sign in
  });

  it("and it stays at zero when time passes: demo listings that end do not turn into donations", async () => {
    await ff(24 * 60);
    const db = store.read();
    expect(db.donationBatches).toHaveLength(0);
    expect(db.impact.filter((e) => e.source === "ngo_collection")).toHaveLength(0);
  });

  it("moderation: flagged items in the queue, a hidden listing, and a dismissed one that stays dismissed", async () => {
    const q = (await mod.moderationQueue(store.read()));
    const open = q.filter((i) => i.state === "open");
    expect(open.some((i) => i.targetType === "listing" && i.targetId === "l_11")).toBe(true); // keyword
    expect(open.some((i) => i.targetType === "listing" && i.targetId === "l_4")).toBe(true); // 3 reports
    expect(open.some((i) => i.targetType === "review" && i.targetId === "rv_seed_bad")).toBe(true); // keyword in a review
    expect(q.find((i) => i.targetId === "l_10")!.state).toBe("hidden");
    expect(q.find((i) => i.targetId === "l_5")!.state).toBe("resolved");
  });

  it("the seeded store survives the clock moving forward (jobs run, nothing breaks)", async () => {
    await ff(60);
    expect(store.read().listings.length).toBeGreaterThan(10);
  });
});

describe("translations ship complete", () => {
  it("every English key has Hindi and Kannada text", () => {
    const r = checkCatalog({ en, hi, kn });
    expect(r.ok).toBe(true);
    expect(Object.keys(en).length).toBeGreaterThan(200);
  });
});
