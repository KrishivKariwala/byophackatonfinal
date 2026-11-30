import "./scratch-env";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createScratch } from "../scripts/db-scratch";
import { buildSeed } from "../lib/seed";
import { readDb, resetStore, transaction } from "../lib/store";
import { closePool, pool } from "../lib/pg/db";

// scratch schema only (sap_scratch); never the real one
beforeAll(async () => { await createScratch(false); await resetStore(buildSeed(Date.now())); });
afterAll(async () => { await closePool(); });

describe("a confirmed spot is stored (migration 0016)", () => {
  it("outlet and NGO geo round-trip through the database; an unconfirmed place stays empty", async () => {
    const d0 = await readDb(); const o = d0.outlets[0], n = d0.ngos[0];
    expect(o.geo).toBeUndefined(); expect(n.geo).toBeUndefined();
    await transaction((tx) => { const x = tx.db.outlets.find((y) => y.id === o.id)!; x.geo = "pin"; x.lat = 12.97024; x.lng = 77.63909; tx.db.ngos.find((y) => y.id === n.id)!.geo = "gps"; });
    const d1 = await readDb();
    expect(d1.outlets.find((y) => y.id === o.id)).toMatchObject({ geo: "pin", lat: 12.97024, lng: 77.63909 });
    expect(d1.ngos.find((y) => y.id === n.id)!.geo).toBe("gps");
    expect(d1.outlets.filter((y) => y.id !== o.id).every((y) => y.geo === undefined)).toBe(true);
    const row = (await pool().query("select geo_source from sap_scratch.outlets where geo_source is not null")).rows;
    expect(row).toEqual([{ geo_source: "pin" }]);
    await transaction((tx) => { delete tx.db.outlets.find((y) => y.id === o.id)!.geo; });
    expect((await readDb()).outlets.find((y) => y.id === o.id)!.geo).toBeUndefined();
  });
  it("the database refuses any other value", async () => {
    await expect(pool().query("update sap_scratch.outlets set geo_source = 'guess'")).rejects.toThrow(/check/);
  });
});
