import { afterEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";

process.env.DEMO_DB_PATH = path.join(os.tmpdir(), `sap-live-switch-${process.pid}.json`);
const kt = await import("@/lib/kitchen-themes");
const { buildSeed } = await import("@/lib/seed");
const { ensureKitchen } = await import("@/lib/seed-kitchen");
const { homeFor, skipPersonaFor } = await import("@/lib/auth");
const { inShowcase, featuredRestaurants } = await import("@/lib/consumer/showcase");
const { plainLogo, plainPhoto } = await import("@/lib/consumer/plain");
const { toUuid } = await import("@/lib/pg/uuid");
import type { DB, Profile } from "@/lib/types";

const KEYS = ["VERCEL_ENV", "KITCHEN_ENABLED", "SHOWCASE_ONLY", "STORE", "NODE_ENV"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
const env = process.env as Record<string, string | undefined>; // (NODE_ENV is read-only in the types)
const set = (e: Partial<Record<(typeof KEYS)[number], string | undefined>>) => { for (const k of KEYS) { const v = k in e ? e[k] : undefined; if (v === undefined) delete env[k]; else env[k] = v; } };
afterEach(() => { for (const k of KEYS) { if (saved[k] === undefined) delete env[k]; else env[k] = saved[k]; } });

describe("the switches for the 3D kitchens on the live site", () => {
  it("off by default on the live site, on for previews, and KITCHEN_ENABLED=1 turns the kitchens on without turning the five-restaurant limit on", () => {
    set({ VERCEL_ENV: "production", NODE_ENV: "production" });
    expect(kt.kitchenEnabled()).toBe(false); expect(kt.showcaseOnly()).toBe(false); expect(kt.testVersion()).toBe(false);
    set({ VERCEL_ENV: "preview", NODE_ENV: "production" });
    expect(kt.kitchenEnabled()).toBe(true); expect(kt.showcaseOnly()).toBe(true); expect(kt.testVersion()).toBe(true);
    set({ VERCEL_ENV: "production", NODE_ENV: "production", KITCHEN_ENABLED: "1" });
    expect(kt.kitchenEnabled()).toBe(true); expect(kt.showcaseOnly()).toBe(false); expect(kt.testVersion()).toBe(false);
    set({ VERCEL_ENV: "production", NODE_ENV: "production", KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1" });
    expect(kt.showcaseOnly()).toBe(true);
    set({ VERCEL_ENV: "production", NODE_ENV: "production", SHOWCASE_ONLY: "1" });
    expect(kt.kitchenEnabled()).toBe(false); // the limit alone does not switch the kitchens on
  });

  it("with the kitchens on but no limit, every restaurant is still shown to customers and the top-of-Explore five is not used", () => {
    set({ VERCEL_ENV: "production", NODE_ENV: "production", KITCHEN_ENABLED: "1" });
    const db = buildSeed(Date.now());
    const v = db.vendors.find((x) => x.id === "v_4")!, o = db.outlets.find((x) => x.vendorId === "v_4")!;
    expect(inShowcase(v, o)).toBe(true);
    expect(featuredRestaurants(db, [])).toEqual([]);
    set({ VERCEL_ENV: "production", NODE_ENV: "production", KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1" });
    expect(inShowcase(v, o)).toBe(false);
  });

  it("a vendor lands at the restaurant door on the live site only when their restaurant has a kitchen", () => {
    set({ VERCEL_ENV: "production", NODE_ENV: "production", KITCHEN_ENABLED: "1" });
    const db: DB = buildSeed(Date.now()); ensureKitchen(db, Date.now());
    const me = (id: string) => db.profiles.find((p) => p.id === id) as Profile;
    expect(homeFor(db, me("u_paris"))).toBe("/v/outlets");
    expect(homeFor(db, me("u_ravi"))).toBe("/v"); // an ordinary restaurant: the ordinary dashboard
    set({ VERCEL_ENV: "preview", NODE_ENV: "production" });
    expect(homeFor(db, me("u_ravi"))).toBe("/v/outlets"); // the test version keeps what it always did
    set({ VERCEL_ENV: "production", NODE_ENV: "production" });
    expect(homeFor(db, me("u_paris"))).toBe("/v");
    expect(skipPersonaFor("vendor")).toBe("u_ravi");
  });
});

describe("on the database store the demo restaurants have fixed uuid ids, and everything finds them", () => {
  const dbOf = (): DB => { const d = buildSeed(Date.now()); return d; };
  it("ensureKitchen adds the owner, vendor, six outlets and membership once, with uuids, and a second run changes nothing", () => {
    set({ VERCEL_ENV: "production", NODE_ENV: "production", STORE: "supabase" });
    const db: DB = { ...dbOf(), profiles: [], vendors: [], outlets: [], memberships: [] } as DB;
    ensureKitchen(db, Date.now());
    expect(db.profiles.map((p) => p.id)).toEqual([toUuid("u_paris")]);
    expect(db.vendors.map((v) => v.id)).toEqual([toUuid("v_paris")]);
    expect(db.vendors[0].ownerId).toBe(toUuid("u_paris"));
    expect(db.outlets).toHaveLength(6);
    expect(db.outlets.every((o) => o.vendorId === toUuid("v_paris") && /^[0-9a-f-]{36}$/.test(o.id))).toBe(true);
    expect(db.memberships).toHaveLength(1);
    const snapshot = JSON.stringify(db);
    ensureKitchen(db, Date.now() + 1000);
    expect(db.profiles).toHaveLength(1); expect(db.vendors).toHaveLength(1); expect(db.outlets).toHaveLength(6); expect(db.memberships).toHaveLength(1);
    expect(JSON.parse(JSON.stringify(db)).outlets.map((o: { id: string }) => o.id)).toEqual(JSON.parse(snapshot).outlets.map((o: { id: string }) => o.id));
  });
  it("the two ordinary showcase restaurants and their logos and pictures are found by their uuid ids", () => {
    set({ VERCEL_ENV: "production", NODE_ENV: "production", STORE: "supabase", KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1" });
    const v1 = toUuid("v_1");
    expect(plainLogo(v1)).toContain("crumb-co/logo.webp");
    expect(plainPhoto(v1, "Garlic Loaf")).toContain("garlic-loaf");
    expect(plainLogo(toUuid("v_2"))).toContain("masala-lane");
    expect(plainLogo("v_1")).toBeUndefined(); // (the readable id is not what the database holds)
    const v = { id: v1, businessName: "Crumb & Co. Bakery (Demo)" }, o = { id: toUuid("o_1"), name: "Crumb & Co. · Koramangala", address: "x" };
    expect(inShowcase(v, o)).toBe(true);
  });
});
