import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-walk-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
process.env.VERCEL_ENV = "preview"; // the restaurant looks (and so the walk-in) exist on test deployments only

const store = await import("@/lib/store");
const { buildSeed } = await import("@/lib/seed");
const { ensureKitchen } = await import("@/lib/seed-kitchen");
const { KITCHEN_THEMES } = await import("@/lib/kitchen-themes");
const walk = await import("@/lib/consumer/walk");
import type { DB } from "@/lib/types";

const paris = KITCHEN_THEMES["paris-panini"];
function db0(): DB { const db = buildSeed(Date.now()); ensureKitchen(db, Date.now()); return db; }
function list(db: DB, title: string, outletId = "o_paris_1", qty = 5) {
  const diet = /mathieu|chicken/i.test(title) ? "Non-vegetarian" : "Vegetarian";
  const base = db.listings.find((l) => l.status === "Live")!; const n = Date.now();
  db.listings.push({ ...base, id: `w_${db.listings.length}_${title.length}`, vendorId: "v_paris", outletId, title, diet, qtyAvailable: qty, qtyTotal: qty, status: "Live", windowStart: new Date(n - 60_000).toISOString(), windowEnd: new Date(n + 3 * 3_600_000).toISOString(), publicVisibleAt: undefined, hiddenByAdmin: false, donationOnly: false });
}
beforeEach(async () => { if (fs.existsSync(tmp)) fs.rmSync(tmp); await store.resetStore(buildSeed(Date.now())); });

describe("matching a listing to a signature dish", () => {
  it("by the dish's name in English, Hindi or Kannada, ignoring case and extra words", () => {
    expect(walk.matchDish(paris, "Laura panini")).toBe(0);
    expect(walk.matchDish(paris, "LAURA PANINI (large)")).toBe(0);
    expect(walk.matchDish(paris, "Mathieu पैनिनी")).toBe(2);
    expect(walk.matchDish(paris, "Roasted Veggies & Mozzarella wrap")).toBe(3);
  });
  it("a generic title never becomes a particular dish; '&' equals 'and'; accents do not matter; veg and non-veg are never mixed up", () => {
    expect(walk.matchDish(paris, "Panini")).toBe(-1);
    expect(walk.matchDish(paris, "Mozzarella wrap")).toBe(-1);
    expect(walk.matchDish(paris, "Roasted Veggies and Mozzarella wrap")).toBe(3);
    expect(walk.matchDish(paris, "Laurá panini")).toBe(0); // the accent is folded away
    expect(walk.matchDish(paris, "Peri-Peri Chicken & Mozzarella wrap", "Non-vegetarian")).toBe(4);
    expect(walk.matchDish(paris, "Peri-Peri Chicken & Mozzarella wrap", "Vegetarian")).toBe(-1);
    expect(walk.matchDish(paris, "Mathieu panini", "Vegetarian")).toBe(-1);
    expect(walk.matchDish(paris, "Mathieu panini", "Non-vegetarian")).toBe(2);
  });
  it("does not match something unrelated or too short", () => {
    expect(walk.matchDish(paris, "Filter coffee flask")).toBe(-1);
    expect(walk.matchDish(paris, "ab")).toBe(-1);
    expect(walk.matchDish(paris, "")).toBe(-1);
  });
});

describe("the walk-in's dishes", () => {
  it("shows today's signature dishes in the kitchen's order, and offers the other live dishes separately", async () => {
    const db = db0(); list(db, "Mathieu panini"); list(db, "Laura panini"); list(db, "Filter coffee flask"); list(db, "Laura panini"); // a second Laura is not a second plate
    await store.resetStore(db);
    const w = walk.walkView(store.read(), "o_paris_1")!;
    expect(w.dishes.map((d) => d.index)).toEqual([0, 2]);
    expect(w.extras.map((e) => e.title).sort()).toEqual(["Filter coffee flask", "Laura panini"]);
    expect(w.theme.id).toBe("paris-panini");
  });
  it("has no walk for a restaurant without its own look, or one with no signature dish on today", async () => {
    const db = db0(); list(db, "Filter coffee flask");
    await store.resetStore(db);
    expect(walk.walkView(store.read(), "o_paris_1")!.dishes).toHaveLength(0);
    expect(walk.walkView(store.read(), "o_1")).toBeNull();
    expect(walk.walkView(store.read(), "nope")).toBeNull();
  });
  it("another outlet of the same restaurant has its own walk", async () => {
    const db = db0(); list(db, "Laura panini", "o_paris_1"); list(db, "Mathieu panini", "o_paris_2");
    await store.resetStore(db);
    expect(walk.walkView(store.read(), "o_paris_1")!.dishes.map((d) => d.item.title)).toEqual(["Laura panini"]);
    expect(walk.walkView(store.read(), "o_paris_2")!.dishes.map((d) => d.item.title)).toEqual(["Mathieu panini"]);
  });
});

describe("the Walking Street", () => {
  it("lists the restaurants with their own look, most ordered first, only those with a match for a search, and the others beside it", async () => {
    const { streetView } = await import("@/lib/consumer/street");
    const db = db0();
    list(db, "Laura panini"); list(db, "Margherita pizza", "o_pita_2"); list(db, "Margherita pizza", "o_paris_2");
    // Smash Guys has sold the most in the last 30 days
    const smashV = db.vendors.find((v) => v.id === "v_paris")!; void smashV;
    const base = db.reservations[0]; const n = Date.now();
    for (let k = 0; k < 3; k++) db.reservations.push({ ...base, id: `rs_${k}`, outletId: "o_smash_1", vendorId: "v_paris", status: "Picked up", pickedUpAt: new Date(n - 86_400_000).toISOString() });
    await store.resetStore(db);
    const all = await streetView(store.read(), "");
    expect(all.shops.map((s) => s.name)).toEqual(["Smash Guys", "Paris Panini", "The Pizza Bakery"].filter((x) => all.shops.some((s) => s.name === x)));
    expect(all.shops[0].name).toBe("Smash Guys"); // most ordered first (smash has no live dish here, but ranks by orders)
    expect(all.shops.length).toBeLessThanOrEqual(10);
    const pizza = await streetView(store.read(), "pizza");
    expect(pizza.shops.map((s) => s.name).sort()).toEqual(["Paris Panini", "The Pizza Bakery"]);
    expect(pizza.shops.every((s) => s.live >= 1 && s.matching.length >= 1)).toBe(true);
    expect(all.shops.every((s) => s.door.leaf.w > 0 && s.door.dir.startsWith("/kitchen/"))).toBe(true); // each shop carries its own vendor-side door
    expect(pizza.shops.find((s) => s.name === "The Pizza Bakery")!.outletId).toBe("o_pita_2");
    expect((await streetView(store.read(), "zzzz")).shops).toHaveLength(0);
  });
});

describe("the restaurant's own photos", () => {
  it("a signature dish of a restaurant with its own look carries that restaurant's photo; other dishes keep the tile", async () => {
    const { themedPhoto } = await import("@/lib/consumer/dishmatch");
    expect(themedPhoto(paris, "Laura panini")).toBe("/kitchen/paris-panini/laura-a.webp");
    expect(themedPhoto(paris, "LAURA PANINI (large)")).toBe("/kitchen/paris-panini/laura-a.webp");
    expect(themedPhoto(paris, "Filter coffee flask")).toBeUndefined();
    const { buildItems } = await import("@/lib/consumer/explore");
    const db = db0(); list(db, "Laura panini"); list(db, "Filter coffee flask");
    await store.resetStore(db);
    const items = buildItems(store.read(), { lat: 12.95, lng: 77.62 });
    expect(items.find((i) => i.title === "Laura panini")?.imageUrl).toBe("/kitchen/paris-panini/laura-a.webp");
    expect(items.find((i) => i.title === "Filter coffee flask")?.imageUrl).toBeFalsy();
  });
});
