import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { buildSeed } from "../lib/seed";
import { ensureKitchen, KITCHEN_OWNER_NAME } from "../lib/seed-kitchen";
import { KITCHEN_THEMES, areaOf, restaurantOf, themeForRestaurant } from "../lib/kitchen-themes";
import { shownName } from "../lib/restaurant-name";

describe("restaurants are groups of outlets (test version)", () => {
  it("an outlet's restaurant and area come from its name", () => {
    expect(restaurantOf({ name: "Paris Panini · Indiranagar", address: "x" }, "Fallback")).toBe("Paris Panini");
    expect(areaOf({ name: "Paris Panini · Indiranagar", address: "x" })).toBe("Indiranagar");
    expect(restaurantOf({ name: "Koramangala", address: "x" }, "Crumb & Co.")).toBe("Crumb & Co.");
    expect(areaOf({ address: "12 Main Rd" })).toBe("12 Main Rd");
  });
  it("all three restaurants have their own look and kitchen", () => {
    expect(themeForRestaurant("Paris Panini")?.id).toBe("paris-panini");
    expect(themeForRestaurant("Smash Guys")?.id).toBe("smash-guys");
    expect(themeForRestaurant("The Pizza Bakery")?.id).toBe("pizza-bakery");
    expect(themeForRestaurant("Some Other Place")).toBeNull();
  });
  it("each look has its own room, fonts and colours (nothing is shared by accident)", () => {
    const paris = KITCHEN_THEMES["paris-panini"], smash = KITCHEN_THEMES["smash-guys"], pizza = KITCHEN_THEMES["pizza-bakery"];
    expect(paris.layout).toBe("round"); expect(smash.layout).toBe("diner"); expect(pizza.layout).toBe("hall");
    expect(new Set([paris.colors.brand, smash.colors.brand, pizza.colors.brand]).size).toBe(3);
    expect(new Set([paris.door.dir, smash.door.dir, pizza.door.dir]).size).toBe(3);
    expect(new Set([paris.hub.background, smash.hub.background, pizza.hub.background]).size).toBe(3);
    expect(smash.dishes).toHaveLength(7);
    expect(pizza.dishes).toHaveLength(7);
    expect(paris.dishes).toHaveLength(5);
  });
  it("The Pizza Bakery sells mains and sides only, priced from its menu, with two photos each and a veg and a non-veg choice", () => {
    const pizza = KITCHEN_THEMES["pizza-bakery"];
    expect(pizza.dishes.every((d) => d.category === "Meals" || d.category === "Snacks")).toBe(true);
    expect(pizza.dishes.every((d) => d.full > 0 && d.photos.length >= 2 && d.plate.includes("/kitchen/pizza-bakery/"))).toBe(true);
    expect(new Set(pizza.dishes.map((d) => d.id)).size).toBe(7);
    expect(pizza.dishes.some((d) => d.veg)).toBe(true); expect(pizza.dishes.some((d) => !d.veg)).toBe(true);
    expect(Object.fromEntries(pizza.dishes.map((d) => [d.id, d.full]))).toEqual({ "stuffed-garlic-bread": 348, margherita: 380, "four-cheese": 455, "truffled-funghi": 455, "lamb-pepp": 595, "chicken-cafreal": 460, lasagna: 478 });
    expect(pizza.dishes.filter((d) => d.mustTry).map((d) => d.id)).toEqual(["lamb-pepp"]);
  });
  it("every photo of every restaurant exists on disk", () => {
    for (const t of Object.values(KITCHEN_THEMES)) for (const d of t.dishes) for (const f of [d.plate, ...d.photos.map((p) => p.src)]) expect(existsSync(path.join(process.cwd(), "public", f)), f).toBe(true);
    for (const t of Object.values(KITCHEN_THEMES)) for (const f of ["facade", "door-left", "door-right"]) expect(existsSync(path.join(process.cwd(), "public", t.door.dir, `${f}.webp`)), `${t.id} ${f}`).toBe(true);
  });
  it("Smash Guys sells mains and sides only: no drinks or desserts, every dish priced and with two photos", () => {
    const smash = KITCHEN_THEMES["smash-guys"];
    expect(smash.dishes.every((d) => d.category === "Meals" || d.category === "Snacks")).toBe(true);
    expect(smash.dishes.every((d) => d.full > 0 && d.photos.length >= 2 && d.plate.includes("/kitchen/smash-guys/"))).toBe(true);
    expect(new Set(smash.dishes.map((d) => d.id)).size).toBe(7);
    expect(smash.dishes.some((d) => d.veg)).toBe(true);
  });
  it("the demo owner gets three restaurants with outlets, and running it again changes nothing", () => {
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const mine = db.outlets.filter((o) => o.vendorId === "v_paris");
    const restaurants = [...new Set(mine.map((o) => restaurantOf(o, "?")))];
    expect(restaurants).toEqual(["Paris Panini", "Smash Guys", "The Pizza Bakery"]);
    expect(mine.map((o) => o.id)).toEqual(["o_paris_1", "o_paris_2", "o_smash_1", "o_smash_2", "o_pita_1", "o_pita_2"]);
    expect(mine.filter((o) => restaurantOf(o, "?") === "Smash Guys").map((o) => o.name)).toEqual(["Smash Guys · Indiranagar", "Smash Guys · HSR Layout"]);
    expect(db.profiles.find((p) => p.id === "u_paris")?.name).toBe(KITCHEN_OWNER_NAME);
    const counts = [db.profiles.length, db.vendors.length, db.outlets.length, db.memberships.length];
    ensureKitchen(db, Date.now());
    expect([db.profiles.length, db.vendors.length, db.outlets.length, db.memberships.length]).toEqual(counts);
  });
  it("a store that still has the old name for the third restaurant is renamed, not duplicated", () => {
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    for (const o of db.outlets.filter((x) => x.id.startsWith("o_pita_"))) o.name = o.name!.replace("The Pizza Bakery", "Pita Bakery");
    ensureKitchen(db, Date.now());
    const names = db.outlets.filter((o) => o.id.startsWith("o_pita_")).map((o) => o.name);
    expect(names).toEqual(["The Pizza Bakery · Jayanagar", "The Pizza Bakery · Koramangala"]);
    expect(db.outlets.filter((o) => o.vendorId === "v_paris")).toHaveLength(6);
  });
  it("a store whose Smash Guys outlet was still in Koramangala is moved to Indiranagar, not duplicated", () => {
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const o = db.outlets.find((x) => x.id === "o_smash_1")!; o.name = "Smash Guys · Koramangala"; o.neighbourhood = "Koramangala"; delete o.geo; // (a store that old has no confirmed spot)
    ensureKitchen(db, Date.now());
    expect(db.outlets.filter((x) => x.id === "o_smash_1")).toHaveLength(1);
    expect(db.outlets.find((x) => x.id === "o_smash_1")).toMatchObject({ name: "Smash Guys · Indiranagar", neighbourhood: "Indiranagar" });
  });
  it("a spot the owner confirmed on a map is never moved back by the re-sync", () => {
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const o = db.outlets.find((x) => x.id === "o_paris_2")!; Object.assign(o, { address: "4th Cross, RMV 2nd Stage, Bengaluru", lat: 13.0301, lng: 77.5702, geo: "pin" });
    ensureKitchen(db, Date.now());
    expect(db.outlets.find((x) => x.id === "o_paris_2")).toMatchObject({ lat: 13.0301, lng: 77.5702, geo: "pin" });
  });
  it("a store written by the earlier version (one restaurant, old owner name) is topped up", () => {
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    db.outlets = db.outlets.filter((o) => !/smash|pita/.test(o.id)); db.profiles.find((p) => p.id === "u_paris")!.name = "Marc (Demo vendor)";
    ensureKitchen(db, Date.now());
    expect(db.outlets.filter((o) => o.vendorId === "v_paris")).toHaveLength(6);
    expect(db.profiles.find((p) => p.id === "u_paris")?.name).toBe(KITCHEN_OWNER_NAME);
  });
});

describe("customers and charities see the restaurant's own name, not the account's", () => {
  it("shownName: the restaurant of the outlet, keeping a demo account's (Demo) marking", () => {
    expect(shownName({ businessName: "Paris Panini (Demo)" }, { name: "Smash Guys · Indiranagar" })).toBe("Smash Guys (Demo)");
    expect(shownName({ businessName: "Real Bakery" }, { name: "Second Place · Jayanagar" })).toBe("Second Place");
  });
  it("shownName: the short form of the account's own name is the same business, so the account's name stays", () => {
    expect(shownName({ businessName: "Crumb & Co. Bakery (Demo)" }, { name: "Crumb & Co. · Koramangala" })).toBe("Crumb & Co. Bakery (Demo)");
    expect(shownName({ businessName: "Real Bakery" }, { name: "Real Bakery · Indiranagar" })).toBe("Real Bakery");
  });
  it("shownName: an outlet with a plain name, or no outlet, shows the account's own business name", () => {
    expect(shownName({ businessName: "Crumb & Co. (Demo)" }, { name: "Koramangala" })).toBe("Crumb & Co. (Demo)");
    expect(shownName({ businessName: "Crumb & Co. (Demo)" }, {})).toBe("Crumb & Co. (Demo)");
    expect(shownName({ businessName: "Crumb & Co. (Demo)" }, null)).toBe("Crumb & Co. (Demo)");
    expect(shownName({ businessName: "Crumb & Co. (Demo)" })).toBe("Crumb & Co. (Demo)");
  });
  it("a listing from each of the owner's restaurants carries that restaurant's name; another vendor's listing is unchanged", async () => {
    process.env.DEMO_DB_PATH = path.join(process.cwd(), "node_modules", ".cache", `sap-names-${process.pid}.json`);
    const { enrichListing } = await import("../lib/services");
    const db = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const base = db.listings.find((l) => l.vendorId !== "v_paris")!;
    expect(enrichListing(db, base).vendor.businessName).toBe(db.vendors.find((v) => v.id === base.vendorId)!.businessName);
    const mine = { ...base, vendorId: "v_paris" };
    const nameAt = (outletId: string) => enrichListing(db, { ...mine, outletId }).vendor.businessName;
    expect(nameAt("o_paris_1")).toBe("Paris Panini (Demo)");
    expect(nameAt("o_smash_1")).toBe("Smash Guys (Demo)");
    expect(nameAt("o_smash_2")).toBe("Smash Guys (Demo)");
    expect(nameAt("o_pita_1")).toBe("The Pizza Bakery (Demo)");
    expect(nameAt("o_pita_2")).toBe("The Pizza Bakery (Demo)");
  });
});
