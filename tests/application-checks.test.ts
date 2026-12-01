import { describe, expect, it } from "vitest";
import { applicationChecks } from "@/lib/application-checks";
import { buildSeed } from "@/lib/seed";
import type { DB, Ngo, Vendor } from "@/lib/types";

const NOW = Date.parse("2026-11-30T10:00:00Z");
const base = () => buildSeed(NOW) as DB;
const level = (r: ReturnType<typeof applicationChecks>, id: string) => r.checks.filter((c) => c.id === id).map((c) => c.level);

function vendorWith(db: DB, over: Partial<Vendor>, phoneDemo = false, google = false) {
  const owner = { id: "p_new", name: "New Owner", phone: "9811100001", email: "owner@x.com", role: "vendor" as const, createdAt: "", demo: phoneDemo, ...(google ? { googleSub: "g1" } : {}) };
  db.profiles.push(owner);
  const v: Vendor = { id: "v_new", ownerId: "p_new", businessName: "Fresh Crust", contactName: "A", phone: "9811100001", email: "owner@x.com", fssaiNumber: "12345678901234", operatingHours: "9-5", payoutUpi: "fresh@okbank", documents: ["/api/uploads/a.png"], status: "Pending", createdAt: "", details: { fssaiExpiry: "2027-12-01", businessType: "bakery" }, ...over };
  db.vendors.push(v); db.outlets.push({ id: "o_new", vendorId: "v_new", address: "12 Church St", neighbourhood: "Indiranagar", lat: 12.97, lng: 77.64, payAtPickup: false });
  return v;
}

describe("the admin's checklist for a registration", () => {
  it("a clean, really-verified vendor with a confirmed spot is 'ready'", () => {
    const db = base(); const v = vendorWith(db, {}, false, true); db.outlets.find((o) => o.vendorId === v.id)!.geo = "pin";
    const r = applicationChecks(db, "vendor", v, NOW);
    expect(r.verdict).toBe("ready"); expect(r.bad).toBe(0); expect(r.warn).toBe(0);
    expect(level(r, "phone")).toEqual(["ok"]); expect(level(r, "email")).toEqual(["ok"]); expect(level(r, "dup")).toEqual(["ok"]); expect(level(r, "place")).toEqual(["ok"]);
  });
  it("problems come first: expired licence, bad FSSAI number, no documents", () => {
    const db = base(); const v = vendorWith(db, { fssaiNumber: "123", documents: [], details: { fssaiExpiry: "2026-01-01" } }, false, true);
    const r = applicationChecks(db, "vendor", v, NOW);
    expect(r.verdict).toBe("problems"); expect(r.checks.slice(0, 3).every((c) => c.level === "bad")).toBe(true);
    expect(level(r, "fssai")).toEqual(["bad"]); expect(level(r, "licence")).toEqual(["bad"]); expect(level(r, "docs")).toEqual(["bad"]);
  });
  it("a licence that ends within 60 days is a warning, with the days left", () => {
    const db = base(); const v = vendorWith(db, { details: { fssaiExpiry: "2026-12-30" } }, false, true);
    const c = applicationChecks(db, "vendor", v, NOW).checks.find((x) => x.id === "licence")!;
    expect(c.level).toBe("warn"); expect(c.vars).toMatchObject({ days: 30 });
  });
  it("a badly formed phone, an unverified e-mail and a missing e-mail are warnings, not problems", () => {
    const db = base(); const v = vendorWith(db, { phone: "12345" });
    let r = applicationChecks(db, "vendor", v, NOW);
    expect(r.verdict).toBe("check"); expect(level(r, "phone")).toEqual(["warn"]); expect(level(r, "email")).toEqual(["warn"]);
    v.email = ""; r = applicationChecks(db, "vendor", v, NOW); expect(level(r, "emailNone")).toEqual(["warn"]);
  });
  it("finds another registration with the same phone, e-mail or licence number (problem) or the same name (warning)", () => {
    const db = base(); const other = db.vendors[0];
    const v = vendorWith(db, { phone: other.phone, email: other.email, fssaiNumber: other.fssaiNumber, businessName: other.businessName }, false, true);
    const dups = applicationChecks(db, "vendor", v, NOW).checks.filter((c) => c.id === "dup");
    expect(dups.map((d) => `${d.vars!.what}:${d.level}`).sort()).toEqual(["email:bad", "fssai:bad", "name:warn", "phone:bad"]);
    expect(dups.every((d) => d.vars!.who === other.businessName)).toBe(true);
  });
  it("a spot nobody confirmed on a map is a warning (so Directions cannot point somewhere random); a picked or GPS spot is fine", () => {
    const db = base(); const v = vendorWith(db, {}, false, true); const o = db.outlets.find((x) => x.vendorId === v.id)!;
    expect(level(applicationChecks(db, "vendor", v, NOW), "place")).toEqual(["warn"]);
    o.geo = "pin"; expect(level(applicationChecks(db, "vendor", v, NOW), "place")).toEqual(["ok"]);
    o.geo = "gps"; expect(applicationChecks(db, "vendor", v, NOW).checks.find((c) => c.id === "place")!.vars).toMatchObject({ how: "gps" });
    o.lat = 0; expect(level(applicationChecks(db, "vendor", v, NOW), "place")).toEqual(["warn"]); // a pin outside India is not trusted
  });
  it("an address that names another area, or a spot far from the chosen area, is a warning", () => {
    const db = base(); const v = vendorWith(db, {}, false, true); const o = db.outlets.find((x) => x.vendorId === v.id)!;
    expect(level(applicationChecks(db, "vendor", v, NOW), "area")).toEqual(["ok"]);
    o.address = "5 Lake Road, Jayanagar"; o.neighbourhood = "Koramangala";
    const c = applicationChecks(db, "vendor", v, NOW).checks.find((x) => x.id === "area")!;
    expect(c).toMatchObject({ level: "warn", vars: { area: "Koramangala", named: "Jayanagar" } });
    o.address = "2 Main Road, Vijayanagar"; expect(level(applicationChecks(db, "vendor", v, NOW), "area")).toEqual(["ok"]); // not Jayanagar
    o.address = "12 Church St"; o.geo = "pin"; o.lat = 12.9698; o.lng = 77.75; o.neighbourhood = "Indiranagar";
    expect(level(applicationChecks(db, "vendor", v, NOW), "areaFar")).toEqual(["warn"]);
  });
  it("an NGO: 80G expired is a problem, none is a warning, capacity far above the people it serves is a warning", () => {
    const db = base(); const n0 = db.ngos[0];
    const n: Ngo = { ...n0, id: "n_new", ownerId: "p_n", orgName: "Hope Trust", phone: "9822200002", email: "hope@x.org", registrationNumber: "REG-1", eightyG: { number: "80G/1", validUntil: "2026-01-01" }, capacityMeals: 1000, details: { peopleServedPerDay: 20, panNumber: "ABCDE1234F" }, status: "Pending", registrationDocs: ["/api/uploads/r.pdf"] };
    db.profiles.push({ id: "p_n", name: "Joy", phone: "9822200002", role: "ngo", createdAt: "", demo: false }); db.ngos.push(n);
    let r = applicationChecks(db, "ngo", n, NOW);
    expect(level(r, "eightyG")).toEqual(["bad"]); expect(level(r, "capacity")).toEqual(["warn"]); expect(level(r, "idProof")).toEqual(["ok"]); expect(level(r, "regno")).toEqual(["ok"]);
    n.eightyG = undefined; r = applicationChecks(db, "ngo", n, NOW); expect(level(r, "eightyG")).toEqual(["warn"]);
    n.eightyG = { number: "80G/1", validUntil: "2028-01-01" }; n.capacityMeals = 30; r = applicationChecks(db, "ngo", n, NOW); expect(level(r, "eightyG")).toEqual(["ok"]); expect(level(r, "capacity")).toEqual(["ok"]);
  });
});
