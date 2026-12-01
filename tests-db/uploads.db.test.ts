import "./scratch-env";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createScratch } from "../scripts/db-scratch";
import { buildSeed } from "../lib/seed";
import { readDb, resetStore } from "../lib/store";
import { closePool, pool } from "../lib/pg/db";
import { deleteUploads, missingUploads, readUpload, saveUpload } from "../lib/uploads";
import { registerAccount } from "../lib/auth";
import { closeAccount, changePhone } from "../lib/account";

// scratch schema only (sap_scratch); never the real one
beforeAll(async () => { await createScratch(false); await resetStore(buildSeed(Date.now())); });
// sign-in rows (auth.users) are shared with the real schema, so the one account this test creates is removed again
const made: string[] = [];
afterAll(async () => { if (made.length) await pool().query("delete from auth.users where id = any($1)", [made]); await closePool(); });

const file = (bytes: number, type = "image/png") => new File([new Uint8Array(bytes).fill(7)], "x", { type });

describe("uploads are kept in the database (migration 0018)", () => {
  it("saves, reads the same bytes back, reports missing files and deletes", async () => {
    const a = await saveUpload("u_db", file(2048, "application/pdf")), b = await saveUpload("u_db", file(16));
    const got = (await readUpload(a.split("/").pop()!))!;
    expect([got.type, got.data.length, got.data[0]]).toEqual(["application/pdf", 2048, 7]);
    await deleteUploads([a]);
    expect(await missingUploads([a, b, "demo-certificate.pdf"])).toEqual([a]);
    expect((await pool().query("select count(*)::int as n from sap_scratch.uploads")).rows[0].n).toBe(1);
  });
  it("keeps to the space limit and is closed to the public key (row-level security on)", async () => {
    process.env.UPLOAD_USER_MB = "1";
    await saveUpload("u_full", file(900_000));
    await expect(saveUpload("u_full", file(900_000))).rejects.toMatchObject({ code: "upload_quota" });
    delete process.env.UPLOAD_USER_MB;
    expect((await pool().query("select relrowsecurity from pg_class where oid = 'sap_scratch.uploads'::regclass")).rows[0].relrowsecurity).toBe(true);
  });
});

describe("account changes on the database (migration 0017)", () => {
  it("a new number is stored, and a closed account keeps only an anonymous row", async () => {
    const { profile } = await registerAccount({ name: "Nina Rao", phone: "+91 97111 22233", role: "customer" });
    made.push(profile.id);
    const { setCredential } = await import("../lib/credentials"); const { hashPassword } = await import("../lib/passwords");
    await setCredential(profile.id, await hashPassword("River-stone-81"));
    await changePhone(profile, "+91 97111 44455", "River-stone-81");
    await closeAccount({ ...profile, phone: "+919711144455" }, "DELETE", "River-stone-81");
    const p = (await readDb()).profiles.find((x) => x.id === profile.id)!;
    expect(p.deletedAt).toBeTruthy();
    expect([p.name, p.phone, p.email]).toEqual(["Deleted account", undefined, undefined]);
    const row = (await pool().query("select phone, deleted_at from sap_scratch.profiles where id = $1", [profile.id])).rows[0];
    expect(row.phone).toBeNull(); expect(row.deleted_at).not.toBeNull();
  });
});
