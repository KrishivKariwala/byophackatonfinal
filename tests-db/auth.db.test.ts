import "./scratch-env";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createScratch } from "../scripts/db-scratch";
import { buildSeed } from "../lib/seed";
import { resetStore } from "../lib/store";
import { closePool, pool } from "../lib/pg/db";

// scratch schema only (sap_scratch); never the real one
const otp = await import("../lib/otp");
const auth = await import("../lib/auth");
const sent: { to: string; text: string }[] = [];
const realFetch = globalThis.fetch;
const code = () => /\b(\d{6})\b/.exec(sent[sent.length - 1].text)![1];

beforeAll(async () => { await createScratch(false); await resetStore(buildSeed(Date.now())); });
afterAll(async () => { await closePool(); });
beforeEach(() => {
  process.env.SMS_SIGNIN = "on"; process.env.SMS_PROVIDER = "webhook"; process.env.SMS_WEBHOOK_URL = "http://sms.test/send"; sent.length = 0;
  vi.stubGlobal("fetch", async (u: string, init?: RequestInit) => (String(u).startsWith("http://sms.test/") ? (sent.push(JSON.parse(String(init?.body))), new Response("{}")) : realFetch(u, init)));
});

describe("real sign-in codes on Postgres", () => {
  it("the table keeps a hash, never the code; the right code works once; a wrong one is counted", async () => {
    await otp.sendOtp({ phone: "9812345670", purpose: "register", role: "customer", ipHash: "ip-1" });
    const rows = (await pool().query("select * from sap_scratch.otp_challenges where phone = '+919812345670'")).rows;
    expect(rows).toHaveLength(1); expect(JSON.stringify(rows[0])).not.toContain(code()); expect(rows[0].code_hash).toMatch(/^[0-9a-f]{64}$/);
    const wrong = code() === "000000" ? "111111" : "000000";
    await expect(otp.verifyOtp("9812345670", wrong)).rejects.toMatchObject({ code: "otp_wrong", vars: { left: 4 } });
    await expect(otp.verifyOtp("9812345670", code())).resolves.toEqual({ phone: "+919812345670" });
    await expect(otp.verifyOtp("9812345670", code())).rejects.toMatchObject({ code: "otp_missing" });
  });
  it("five wrong tries lock it, and a fresh code replaces the old one", async () => {
    await otp.sendOtp({ phone: "9812345671", purpose: "signin" }); const first = code(); const wrong = first === "000000" ? "111111" : "000000";
    for (let i = 0; i < 4; i++) await expect(otp.verifyOtp("9812345671", wrong)).rejects.toMatchObject({ code: "otp_wrong" });
    await expect(otp.verifyOtp("9812345671", wrong)).rejects.toMatchObject({ code: "otp_locked" });
    await expect(otp.verifyOtp("9812345671", first)).rejects.toMatchObject({ code: "otp_locked" });
  });
  it("expiry is the database's clock; resend cooldown and the hourly cap hold", async () => {
    await otp.sendOtp({ phone: "9812345672", purpose: "signin" });
    await expect(otp.sendOtp({ phone: "9812345672", purpose: "signin" })).rejects.toMatchObject({ code: "otp_too_soon" });
    await pool().query("update sap_scratch.otp_challenges set expires_at = now() - interval '1 second' where phone = '+919812345672'");
    await expect(otp.verifyOtp("9812345672", code())).rejects.toMatchObject({ code: "otp_expired" });
    for (let i = 0; i < 4; i++) { await pool().query("update sap_scratch.otp_challenges set created_at = now() - interval '40 seconds' where phone = '+919812345672'"); await otp.sendOtp({ phone: "9812345672", purpose: "signin" }); }
    await pool().query("update sap_scratch.otp_challenges set created_at = now() - interval '40 seconds' where phone = '+919812345672'");
    await expect(otp.sendOtp({ phone: "9812345672", purpose: "signin" })).rejects.toMatchObject({ code: "otp_limit" });
  });
});

describe("accounts on Postgres", () => {
  it("register, sign in, 'already have an account', one account per number and side, Google identity stored", async () => {
    const a = await auth.registerAccount({ name: "Db Person", phone: "+91 98123 45680", role: "customer" });
    expect(a.profile.demo).toBe(false); // a real code was used (provider configured)
    await expect(auth.checkAccountRules({ phone: "9812345680", role: "customer", mode: "register" })).rejects.toMatchObject({ code: "already_registered" });
    await expect(auth.checkAccountRules({ phone: "9812345680", role: "ngo", mode: "signin" })).rejects.toMatchObject({ code: "no_account" });
    await expect(auth.checkAccountRules({ phone: "9812345699", role: "customer", mode: "signin" })).rejects.toMatchObject({ code: "no_account_customer" });
    expect((await auth.signInExisting({ phone: "9812345680", role: "customer" })).profile.id).toBe(a.profile.id);
    await auth.linkGoogle(a.profile.id, "g-db-1", "db@example.com");
    expect((await auth.signInExisting({ googleSub: "g-db-1", role: "customer" })).profile.id).toBe(a.profile.id);
    const g = await auth.registerAccount({ name: "Goo", email: "goo@example.com", googleSub: "g-db-2", role: "customer" });
    await expect(auth.registerAccount({ name: "Goo2", googleSub: "g-db-2", role: "customer" })).rejects.toMatchObject({ code: "already_registered" });
    const row = (await pool().query("select google_sub, is_demo, phone from sap_scratch.profiles where google_sub = 'g-db-2'")).rows[0];
    expect(row).toMatchObject({ google_sub: "g-db-2", is_demo: false }); expect(g.profile.role).toBe("customer");
  });
  it("the database itself refuses two accounts on one side with one number, and allows one per side", async () => {
    await pool().query("insert into auth.users (id) values ('00000000-0000-4000-8000-0000000000a1'), ('00000000-0000-4000-8000-0000000000a2') on conflict do nothing");
    await pool().query("insert into sap_scratch.profiles (id, role, name, phone) values ('00000000-0000-4000-8000-0000000000a1', 'customer', 'X', '+91 99999 00001')");
    await expect(pool().query("insert into sap_scratch.profiles (id, role, name, phone) values ('00000000-0000-4000-8000-0000000000a2', 'customer', 'Y', '9999900001')")).rejects.toThrow(/profiles_phone_role_key|duplicate/);
    await expect(pool().query("insert into sap_scratch.profiles (id, role, name, phone) values ('00000000-0000-4000-8000-0000000000a2', 'vendor', 'Y', '9999900001')")).resolves.toBeTruthy();
  });
});
