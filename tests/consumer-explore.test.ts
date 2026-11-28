import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-explore-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;

const store = await import("@/lib/store");
const ex = await import("@/lib/consumer/explore");
const tx = await import("@/lib/consumer/taxonomy");
const { buildSeed } = await import("@/lib/seed");
const { NEIGHBOURHOODS } = await import("@/lib/geo");
const fl = await import("@/lib/consumer/filters");

const k = NEIGHBOURHOODS.Koramangala;
const base = { lat: k.lat, lng: k.lng, radiusKm: 25 };

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  await store.resetStore(buildSeed(Date.now()));
});

describe("what a dish is, from what the restaurant typed", () => {
  it("works out dish type and cuisine", () => {
    expect(tx.deriveTags("Chicken Biryani Tray", "Meals").dishTypes).toEqual(expect.arrayContaining(["biryani", "chicken"]));
    expect(tx.deriveTags("Chicken Biryani Tray", "Meals").cuisines).toContain("north_indian");
    expect(tx.deriveTags("Margherita Pizza", "Meals")).toMatchObject({ dishTypes: ["pizza"], cuisines: ["italian"] });
    expect(tx.deriveTags("Filter Coffee Decoction (500 ml)", "Snacks").dishTypes).toContain("coffee");
    expect(tx.deriveTags("Evening Bread Box", "Bakery").cuisines).toContain("bakery");
  });
  it("understands Hindi and Kannada names and small typing mistakes", () => {
    expect(tx.interpret("बिरयानी").dishTypes).toContain("biryani");
    expect(tx.interpret("ದೋಸೆ").dishTypes).toContain("dosa");
    expect(tx.interpret("pizzas near me").dishTypes).toEqual(["pizza"]);
    expect(tx.interpret("piza").dishTypes).toContain("pizza");
    expect(tx.interpret("south indian").cuisines).toContain("south_indian");
  });
  it("edit distance and typo budget", () => {
    expect(tx.editDistance("biriyani", "biryani", 2)).toBe(1);
    expect(tx.editDistance("abc", "xyz", 1)).toBeGreaterThan(1);
    expect(tx.typoBudget(3)).toBe(0); expect(tx.typoBudget(5)).toBe(1); expect(tx.typoBudget(9)).toBe(2);
  });
  it("diet flags come from what was listed, and 'vegan' is never claimed for dairy or egg", () => {
    expect(tx.dietFlags({ title: "Paneer Butter Masala + 2 Rotis", diet: "Vegetarian", allergens: ["Milk"] })).toMatchObject({ veg: true, vegan: false });
    expect(tx.dietFlags({ title: "Sourdough Half Loaf", diet: "Vegetarian", allergens: ["Gluten"] })).toMatchObject({ veg: true, vegan: true, egg: false });
    expect(tx.dietFlags({ title: "Egg Roll", diet: "Non-vegetarian", allergens: [] })).toMatchObject({ egg: true, nonveg: true, vegan: false });
    expect(tx.dietFlags({ title: "Brownie", diet: "Vegetarian", allergens: ["Egg", "Nuts"] })).toMatchObject({ egg: true, vegan: false });
  });
  it("tile colours are readable and stable", () => {
    expect(tx.tileColour("Crumb & Co.")).toBe(tx.tileColour("Crumb & Co."));
    expect(tx.readableOn("#9C2B1F")).toBe("#ffffff");
    expect(tx.readableOn("#F5C518")).toBe("#1b1209");
  });
});

describe("explore: search, filters, sorting, groups", () => {
  it("returns live dishes with restaurant groups and facets", async () => {
    const r = await ex.explore(base);
    expect(r.total).toBeGreaterThan(5);
    expect(r.items.length).toBe(Math.min(60, r.total));
    expect(r.groups.length).toBeGreaterThan(1);
    expect(r.items.every((i) => i.x.restaurantName && i.x.tile.startsWith("#"))).toBe(true);
    expect(r.facets.cuisines.length).toBeGreaterThan(0);
    expect(r.facets.maxPrice).toBeGreaterThan(0);
  });
  it("finds dishes by type, spelling mistakes and Hindi names", async () => {
    const a = await ex.explore({ ...base, q: "biryani" });
    expect(a.total).toBeGreaterThan(0);
    expect(a.items.every((i) => /biryani/i.test(i.title))).toBe(true);
    const typo = await ex.explore({ ...base, q: "biriyani" });
    expect(typo.items.map((i) => i.id).sort()).toEqual(a.items.map((i) => i.id).sort());
    const hi = await ex.explore({ ...base, q: "बिरयानी" });
    expect(hi.items.map((i) => i.id).sort()).toEqual(a.items.map((i) => i.id).sort());
    expect((await ex.explore({ ...base, q: "zzzzzz" })).total).toBe(0);
  });
  it("finds a restaurant by name and every word must match", async () => {
    const r = await ex.explore({ ...base, q: "crumb" });
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((i) => /crumb/i.test(i.x.restaurantName))).toBe(true);
    expect((await ex.explore({ ...base, q: "crumb biryani" })).total).toBe(0);
  });
  it("filters: diet, allergens, price, discount, surprise bags, rating", async () => {
    const all = await ex.explore(base);
    const veg = await ex.explore({ ...base, diets: ["veg"] });
    expect(veg.total).toBeGreaterThan(0); expect(veg.items.every((i) => i.diet === "Vegetarian")).toBe(true);
    const nonveg = await ex.explore({ ...base, diets: ["nonveg"] });
    expect(nonveg.items.every((i) => i.diet === "Non-vegetarian")).toBe(true);
    expect(veg.total + nonveg.total).toBe(all.total);
    const noMilk = await ex.explore({ ...base, avoid: ["Milk"] });
    expect(noMilk.items.every((i) => !i.allergens.includes("Milk"))).toBe(true);
    const cheap = await ex.explore({ ...base, maxPrice: 150 });
    expect(cheap.items.every((i) => i.rescuePrice <= 150)).toBe(true);
    const mid = await ex.explore({ ...base, minPrice: 100, maxPrice: 180 });
    expect(mid.items.every((i) => i.rescuePrice >= 100 && i.rescuePrice <= 180)).toBe(true);
    const deals = await ex.explore({ ...base, minDiscount: 55 });
    expect(deals.items.every((i) => i.x.discountPct >= 55)).toBe(true);
    const bags = await ex.explore({ ...base, surpriseOnly: true });
    expect(bags.items.every((i) => i.surpriseBag)).toBe(true);
    const rated = await ex.explore({ ...base, minRating: 4 });
    expect(rated.items.every((i) => (i.x.rating ?? 0) >= 4)).toBe(true);
  });
  it("filters: cuisine facets never hide the other cuisines, distance, open now", async () => {
    const all = await ex.explore(base);
    const bakery = await ex.explore({ ...base, cuisines: ["bakery"] });
    expect(bakery.total).toBeGreaterThan(0); expect(bakery.items.every((i) => i.x.cuisines.includes("bakery"))).toBe(true);
    expect(bakery.facets.cuisines.map((c) => c.id)).toEqual(all.facets.cuisines.map((c) => c.id));
    const near = await ex.explore({ ...base, radiusKm: 1 });
    expect(near.items.every((i) => (i.distanceKm ?? 0) <= 1)).toBe(true);
    const open = await ex.explore({ ...base, openNow: true });
    expect(open.items.every((i) => i.x.isOpen)).toBe(true);
  });
  it("sorts", async () => {
    const cheap = (await ex.explore({ ...base, sort: "cheapest" })).items.map((i) => i.rescuePrice);
    expect(cheap).toEqual([...cheap].sort((a, b) => a - b));
    const near = (await ex.explore({ ...base, sort: "nearest" })).items.map((i) => i.distanceKm ?? 0);
    expect(near).toEqual([...near].sort((a, b) => a - b));
    const disc = (await ex.explore({ ...base, sort: "discount" })).items.map((i) => i.x.discountPct);
    expect(disc).toEqual([...disc].sort((a, b) => b - a));
    const soon = (await ex.explore({ ...base, sort: "soonest" })).items.map((i) => Date.parse(i.windowStart));
    expect(soon).toEqual([...soon].sort((a, b) => a - b));
  });
  it("pages", async () => {
    const all = await ex.explore({ ...base, limit: 100 });
    const p1 = await ex.explore({ ...base, limit: 5, offset: 0 });
    const p2 = await ex.explore({ ...base, limit: 5, offset: 5 });
    expect(p1.items.map((i) => i.id)).toEqual(all.items.slice(0, 5).map((i) => i.id));
    expect(p2.items.map((i) => i.id)).toEqual(all.items.slice(5, 10).map((i) => i.id));
    expect(p1.total).toBe(all.total);
  });
  it("shows the next price drop only when it is a real, lower, future price", async () => {
    const db = store.read();
    const l = db.listings.find((x) => db.priceSteps.some((s) => s.listingId === x.id && !s.appliedAt && Date.parse(s.effectiveAt) > Date.now()));
    if (!l) return;
    const r = await ex.explore({ ...base, limit: 120 });
    const it = r.items.find((i) => i.id === l.id);
    if (it?.x.nextDrop) { expect(it.x.nextDrop.price).toBeLessThan(it.rescuePrice); expect(it.x.nextDrop.atMs).toBeGreaterThan(Date.now() - 1000); }
  });
  it("suggests what exists, and decides for the customer with reasons", async () => {
    const s = await ex.suggest("bir", { lat: k.lat, lng: k.lng }, 25);
    expect(s.dishTypes.map((d) => d.id)).toContain("biryani");
    const empty = await ex.suggest("", { lat: k.lat, lng: k.lng }, 25);
    expect(empty.dishTypes.length).toBeGreaterThan(0);
    const d = await ex.decide(base, "u_priya");
    expect(d?.pick.id).toBeTruthy();
    expect(d!.why.length).toBeGreaterThan(0);
    expect(await ex.decide({ ...base, q: "zzzzzz" })).toBeNull();
  });
  it("never shows a sold-out, ended or hidden dish", async () => {
    const r = await ex.explore({ ...base, limit: 120 });
    expect(r.items.every((i) => i.qtyAvailable > 0 && Date.parse(i.windowEnd) > Date.now() && i.status === "Live")).toBe(true);
  });
});

describe("explore stays fast with a big feed", () => {
  it("a text search over 3,000 live dishes takes well under 2 seconds (it was 3 seconds at 5,000 before the words were worked out once per dish)", async () => {
    const db = buildSeed(Date.now());
    const live = db.listings.filter((l) => l.status === "Live");
    const titles = ["Margherita Pizza", "Chicken Biryani Tray", "Masala Dosa", "Brownie Box", "Filter Coffee", "Paneer Butter Masala", "Sourdough Loaf", "Veg Burger"];
    for (let i = 0; i < 3000; i++) db.listings.push({ ...live[i % live.length], id: `perf_${i}`, title: `${titles[i % titles.length]} ${i}`, qtyAvailable: 4 });
    await store.resetStore(db);
    const t0 = performance.now();
    const r = await ex.explore({ ...base, q: "biriyani pizza" });
    const r2 = await ex.explore({ ...base, q: "pizza", sort: "cheapest" });
    expect(performance.now() - t0).toBeLessThan(2000);
    expect(r.total).toBeGreaterThanOrEqual(0); expect(r2.total).toBeGreaterThan(100);
  });
});

describe("review fixes", () => {
  it("egg and dairy are whole words: 'Veggie Burger' and 'Eggless Cake' are not egg dishes, 'Egg Puff' is", () => {
    expect(tx.dietFlags({ title: "Veggie Burger", diet: "Vegetarian", allergens: [] }).egg).toBe(false);
    expect(tx.dietFlags({ title: "Eggless Chocolate Cake", diet: "Vegetarian", allergens: [] }).egg).toBe(false);
    expect(tx.dietFlags({ title: "Egg Puff", diet: "Non-vegetarian", allergens: [] }).egg).toBe(true);
    expect(tx.dietFlags({ title: "Veggie Burger", diet: "Vegetarian", allergens: [] }).vegan).toBe(true);
    expect(tx.containsDairy({ title: "Butter Naan", allergens: [] })).toBe(true);
    expect(tx.containsDairy({ title: "Buttermilk-free Salad Bowl", allergens: [] })).toBe(false);
  });
  it("odd addresses are harmless: prototype keys, reversed prices, junk numbers", () => {
    for (const bad of ["constructor", "__proto__", "toString", "hasOwnProperty"]) expect(fl.fromSearchParams(new URLSearchParams({ hood: bad })).hood).toBe("Koramangala");
    const r = fl.fromSearchParams(new URLSearchParams({ min: "300", max: "100" })); expect([r.minPrice, r.maxPrice]).toEqual([100, 300]);
    const j = fl.fromSearchParams(new URLSearchParams({ km: "abc", rating: "99", off: "-5", sort: "drop table", view: "x", after: "25:99", diet: "veg,evil,egg" }));
    expect(j).toMatchObject({ radius: 5, minRating: 5, minDiscount: 0, sort: "recommended", view: "restaurants", after: "" }); expect(j.diets).toEqual(["veg", "egg"]);
    expect(fl.fromSearchParams(fl.toSearchParams({ ...fl.EMPTY_FILTERS, diets: ["veg"], maxPrice: 150, q: "pizza" }))).toMatchObject({ diets: ["veg"], maxPrice: 150, q: "pizza" });
  });
  it("avoiding egg or milk also hides dishes whose title gives them away, even with no allergen entered", async () => {
    const db = buildSeed(Date.now()); const l = db.listings.find((x) => x.status === "Live")!;
    l.title = "Egg Puff"; l.allergens = []; const m = db.listings.filter((x) => x.status === "Live")[1]; m.title = "Butter Naan"; m.allergens = [];
    await store.resetStore(db);
    const r = await ex.explore({ ...base, avoid: ["Egg", "Milk"], limit: 120 });
    expect(r.items.some((i) => i.id === l.id || i.id === m.id)).toBe(false);
    expect((await ex.explore({ ...base, limit: 120 })).items.some((i) => i.id === l.id)).toBe(true);
  });
  it("a pickup window works across midnight", async () => {
    const db = buildSeed(Date.now()); const now = Date.now(); const l = db.listings.find((x) => x.status === "Live")!;
    l.windowStart = new Date(now - 10 * 60_000).toISOString(); l.windowEnd = new Date(now + 90 * 60_000).toISOString();
    await store.resetStore(db);
    const ist = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(11, 16);
    const stillOpenAt = ist(now + 60 * 60_000), notAfter = ist(now + 100 * 60_000);
    expect((await ex.explore({ ...base, limit: 120, after: stillOpenAt })).items.some((i) => i.id === l.id)).toBe(true);
    expect((await ex.explore({ ...base, limit: 120, after: notAfter })).items.some((i) => i.id === l.id)).toBe(false);
    expect((await ex.explore({ ...base, limit: 120, by: ist(now + 5 * 60_000) })).items.some((i) => i.id === l.id)).toBe(true);
  });
  it("what leaves the server shows popularity only roughly (0 to 3), never exact sales", async () => {
    const r = await ex.explore({ ...base, limit: 120 });
    expect(r.items.every((i) => [0, 1, 2, 3].includes(i.x.popularity))).toBe(true);
    expect(r.groups.every((g) => [0, 1, 2, 3].includes(g.popularity) && g.items.every((i) => [0, 1, 2, 3].includes(i.x.popularity)))).toBe(true);
  });
  it("the same request in the same second shares its work, and a write makes the next one fresh", async () => {
    const a = await ex.explore({ ...base, limit: 120 }); const b = await ex.explore({ ...base, limit: 120 });
    expect(a.items.map((i) => i.id)).toEqual(b.items.map((i) => i.id));
    const db = store.read(); const l = db.listings.find((x) => x.status === "Live")!;
    const next = JSON.parse(JSON.stringify(db)); next.listings.find((x: { id: string }) => x.id === l.id).qtyAvailable = 0;
    await store.resetStore(next);
    expect((await ex.explore({ ...base, limit: 120 })).items.some((i) => i.id === l.id)).toBe(false);
  });
});


describe("the restaurant page", () => {
  const rv = async () => await import("@/lib/consumer/restaurant");
  it("groups an outlet's live dishes into sections by kind, lists its other outlets, and shows sold-out dishes", async () => {
    const { restaurantView } = await rv();
    const db = store.read();
    const live = db.listings.find((l) => l.status === "Live" && l.qtyAvailable > 0)!;
    const v = restaurantView(db, live.outletId)!;
    expect(v).toBeTruthy();
    expect(v.sections.length).toBeGreaterThan(0);
    expect(v.sections.flatMap((s) => s.items).every((i) => i.outletId === live.outletId && i.x.popularity === 0)).toBe(true);
    expect(v.sections.flatMap((s) => s.items).some((i) => i.id === live.id)).toBe(true);
    expect(v.stats.dishes).toBe(v.sections.reduce((n, s) => n + s.items.length, 0));
    expect(v.siblings.some((o) => o.outletId === live.outletId)).toBe(true);
    expect(v.look.tile).toMatch(/^#/);
    // a dish that sold out today appears under "sold out", not as reservable
    const sold = JSON.parse(JSON.stringify(db)); const l2 = sold.listings.find((l: { id: string }) => l.id === live.id); l2.status = "Sold Out"; l2.qtyAvailable = 0;
    const v2 = restaurantView(sold, live.outletId)!;
    expect(v2.soldOut.map((s) => s.id)).toContain(live.id);
    expect(v2.sections.flatMap((s) => s.items).some((i) => i.id === live.id)).toBe(false);
  });
  it("has no page for an unknown outlet, a hidden restaurant or one that is not approved", async () => {
    const { restaurantView } = await rv();
    const db = JSON.parse(JSON.stringify(store.read())); const o = db.outlets[0];
    expect(restaurantView(db, "nope")).toBeNull();
    const v = db.vendors.find((x: { id: string }) => x.id === o.vendorId); v.hiddenByAdmin = true; expect(restaurantView(db, o.id)).toBeNull();
    v.hiddenByAdmin = false; v.status = "Pending"; expect(restaurantView(db, o.id)).toBeNull();
  });
  it("outlets of one restaurant are found together (a restaurant with two areas)", async () => {
    const { restaurantView } = await rv();
    const { ensureKitchen } = await import("@/lib/seed-kitchen");
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const v = restaurantView(db, "o_smash_1")!;
    expect(v.siblings.map((s) => s.outletId).sort()).toEqual(["o_smash_1", "o_smash_2"]);
    expect(v.plain).toBe("Smash Guys");
  });
  it("a dish a charity took inside its priority window never shows as 'sold out' to customers", async () => {
    const { restaurantView } = await rv();
    const db = JSON.parse(JSON.stringify(store.read())); const now = Date.now();
    const l = db.listings.find((x: { status: string }) => x.status === "Live");
    l.status = "Sold Out"; l.qtyAvailable = 0; l.publicVisibleAt = new Date(now + 20 * 60_000).toISOString(); l.donationProcessedAt = undefined;
    expect(restaurantView(db, l.outletId, now)!.soldOut.map((s) => s.id)).not.toContain(l.id);
    l.publicVisibleAt = new Date(now - 60_000).toISOString(); // window over: a dish customers could see, now sold out
    expect(restaurantView(db, l.outletId, now)!.soldOut.map((s) => s.id)).toContain(l.id);
    l.donationProcessedAt = new Date(now - 30_000).toISOString(); // went to the charity
    expect(restaurantView(db, l.outletId, now)!.soldOut.map((s) => s.id)).not.toContain(l.id);
  });
  it("the restaurant page and Explore give a restaurant the same colour and name", async () => {
    const { restaurantView } = await rv();
    const db = store.read(); const l = db.listings.find((x) => x.status === "Live" && x.qtyAvailable > 0)!;
    const page = restaurantView(db, l.outletId)!; const item = page.sections.flatMap((s) => s.items).find((i) => i.id === l.id)!;
    expect(page.look.tile).toBe(item.x.tile);
    expect(item.x.restaurantName.replace(/\s*\(Demo\)\s*$/, "")).toBe(page.plain);
  });
});

