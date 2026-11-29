import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-showcase-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
process.env.VERCEL_ENV = "preview"; // the five-restaurant customer side and the 3D kitchens exist on test deployments only

const store = await import("@/lib/store");
const { buildSeed } = await import("@/lib/seed");
const { ensureKitchen } = await import("@/lib/seed-kitchen");
const explore = await import("@/lib/consumer/explore");
const { featuredRestaurants, SHOWCASE_PLAIN } = await import("@/lib/consumer/showcase");
const { streetView, STREET_PLOTS } = await import("@/lib/consumer/street");
const { walkView } = await import("@/lib/consumer/walk");
import type { DB } from "@/lib/types";

const ORIGIN = { lat: 12.95, lng: 77.62 };
function db0(): DB { const db = buildSeed(Date.now()); ensureKitchen(db, Date.now()); return db; }
/** an extra live dish for one of the owner's outlets */
function list(db: DB, title: string, outletId: string, qty = 5) {
  const base = db.listings.find((l) => l.status === "Live")!; const n = Date.now();
  db.listings.push({ ...base, id: `sc_${db.listings.length}`, vendorId: "v_paris", outletId, title, diet: "Vegetarian", qtyAvailable: qty, qtyTotal: qty, status: "Live", windowStart: new Date(n - 60_000).toISOString(), windowEnd: new Date(n + 3 * 3_600_000).toISOString(), publicVisibleAt: undefined, hiddenByAdmin: false, donationOnly: false });
}
const vendorsOf = (db: DB, items: { id: string }[]) => new Set(items.map((i) => db.listings.find((l) => l.id === i.id)!.vendorId));
beforeEach(async () => { if (fs.existsSync(tmp)) fs.rmSync(tmp); process.env.VERCEL_ENV = "preview"; await store.resetStore(buildSeed(Date.now())); });

describe("the five restaurants a customer sees on the test version", () => {
  it("shows only the three restaurants with their own kitchen and the two ordinary ones, and hides every other demo restaurant", async () => {
    const db = db0(); list(db, "Laura panini", "o_paris_1");
    await store.resetStore(db);
    const live = structuredClone(store.read());
    const seen = vendorsOf(live, explore.buildItems(live, ORIGIN));
    expect([...seen].every((v) => v === "v_paris" || SHOWCASE_PLAIN.includes(v))).toBe(true);
    expect(seen.has("v_paris") && seen.has("v_1") && seen.has("v_2")).toBe(true);
    expect(seen.has("v_4") || seen.has("v_5") || seen.has("v_9")).toBe(false); // the idli room, the biryani house, the tandoor stay hidden from customers
  });
  it("shows every restaurant on the live site (nothing is hidden outside the test version)", async () => {
    await store.resetStore(db0());
    process.env.VERCEL_ENV = "production";
    const live = structuredClone(store.read());
    const seen = vendorsOf(live, explore.buildItems(live, ORIGIN));
    expect(seen.size).toBeGreaterThan(4);
    expect(featuredRestaurants(live, [])).toEqual([]);
  });
  it("lists the three themed restaurants first in Explore, then the others, when a dish is live at each", async () => {
    const db = db0(); list(db, "Margherita pizza", "o_pita_1"); list(db, "Laura panini", "o_paris_1");
    await store.resetStore(db);
    const r = await explore.explore({ ...ORIGIN, radiusKm: 25 });
    const themed = r.groups.map((g) => g.themed);
    expect(themed.indexOf(false)).toBeGreaterThan(-1);
    expect(themed.slice(themed.indexOf(false)).every((x) => !x)).toBe(true); // once an ordinary one starts, no themed one follows
    expect(themed.filter(Boolean).length).toBe(2);
  });
});

describe("a restaurant with several outlets is one card", () => {
  it("Explore lists each restaurant once: one group per restaurant, opening the nearest outlet and naming where else it has food", async () => {
    await store.resetStore(db0());
    const r = await explore.explore({ ...ORIGIN, radiusKm: 25 });
    const names = r.groups.map((g) => g.name);
    expect(new Set(names).size).toBe(names.length); // no restaurant twice
    const crumb = r.groups.find((g) => /Crumb/.test(g.name))!;
    expect(crumb.areas).toHaveLength(2); // Koramangala and Indiranagar
    expect(crumb.areas[0]).toBe(crumb.area); // the card's own area first
    expect(crumb.area).toBe("Koramangala"); // the nearest outlet to the visitor
    const dists = crumb.items.map((i) => i.distanceKm ?? 99);
    expect(crumb.distanceKm).toBeCloseTo(Math.min(...dists), 5);
    expect(crumb.itemCount).toBeGreaterThanOrEqual(4); // the dishes of both outlets are on the one card
    expect(new Set(crumb.items.map((i) => i.x.area)).size).toBe(2);
  });
  it("from the other side of the city the same restaurant is still one card, now opening the other outlet", async () => {
    await store.resetStore(db0());
    const r = await explore.explore({ lat: 12.9784, lng: 77.6408, radiusKm: 25 }); // Indiranagar
    const crumb = r.groups.filter((g) => /Crumb/.test(g.name));
    expect(crumb).toHaveLength(1);
    expect(crumb[0].areas).toHaveLength(2);
  });
});

describe("the top of Explore", () => {
  it("always has all five restaurants, the three with a kitchen first, whether or not a dish is listed", async () => {
    await store.resetStore(db0());
    const live = structuredClone(store.read());
    const f = featuredRestaurants(live, explore.buildItems(live, ORIGIN));
    expect(f.map((x) => x.name)).toEqual(["Paris Panini", "Smash Guys", "The Pizza Bakery", "Crumb & Co. Bakery", "Masala Lane Kitchen"]);
    expect(f.map((x) => x.themed)).toEqual([true, true, true, false, false]);
    expect(f.slice(0, 3).every((x) => x.live === 0 && x.facade?.endsWith("/facade.webp"))).toBe(true); // nothing listed yet, still there, with its own shopfront
    expect(f.slice(3).every((x) => x.live > 0)).toBe(true);
  });
  it("sends a visitor to the outlet with the most dishes today", async () => {
    const db = db0(); list(db, "Laura panini", "o_paris_2"); list(db, "Mathieu panini", "o_paris_2"); list(db, "Laura panini", "o_paris_1");
    await store.resetStore(db);
    const live = structuredClone(store.read());
    const p = featuredRestaurants(live, explore.buildItems(live, ORIGIN)).find((x) => x.name === "Paris Panini")!;
    expect(p.outletId).toBe("o_paris_2");
    expect(p.live).toBe(2); expect(p.outlets).toBe(2);
  });
});

describe("walking into a kitchen with nothing listed", () => {
  it("every restaurant with its own kitchen can be walked, with no dish on offer at all", async () => {
    await store.resetStore(db0());
    for (const o of ["o_paris_1", "o_smash_1", "o_pita_1"]) {
      const w = walkView(store.read(), o);
      expect(w).not.toBeNull();
      expect(w!.dishes).toHaveLength(0); // every dish is then shown in grey
      expect(w!.theme.dishes.length).toBeGreaterThan(4);
    }
  });
  it("the street has five plots; its three restaurants can all be entered even with nothing listed", async () => {
    await store.resetStore(db0());
    expect(STREET_PLOTS).toBe(5);
    const s = await streetView(store.read(), "");
    expect(s.shops.map((x) => x.name).sort()).toEqual(["Paris Panini", "Smash Guys", "The Pizza Bakery"]);
    expect(s.shops.every((x) => x.canWalk && x.live === 0)).toBe(true);
    expect(s.shops.length).toBeLessThanOrEqual(STREET_PLOTS);
  });
});
