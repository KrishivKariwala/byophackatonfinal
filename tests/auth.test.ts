import { beforeEach, describe, expect, it } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-auth-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;

const store = await import("@/lib/store");
const auth = await import("@/lib/auth");
const signin = await import("@/lib/signin");
const passwords = await import("@/lib/passwords");
const credentials = await import("@/lib/credentials");
const session = await import("@/lib/session");
const { buildSeed } = await import("@/lib/seed");

beforeEach(async () => {
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  credentials.resetAttempts();
  await store.resetStore(buildSeed(Date.now()));
});

const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
const profiles = () => store.read().profiles;
const PHONE = "+91 98765 43210", PASS = "Mango-tree-42";
const join = (over: Record<string, unknown> = {}) => signin.registerWithPassword({ name: "Asha Rao", phone: PHONE, password: PASS, role: "customer", who: "w1", ...over });
const login = (over: Record<string, unknown> = {}) => signin.signInWithPassword({ phone: PHONE, password: PASS, role: "customer", who: "w1", ...over });

describe("passwords", () => {
  it("are stored only as salted scrypt hashes", async () => {
    const a = await passwords.hashPassword(PASS), b = await passwords.hashPassword(PASS);
    expect(a).toMatch(/^scrypt\$32768\$8\$3\$/);
    expect(a).not.toBe(b); // its own salt every time
    expect(a).not.toContain(PASS);
    expect(await passwords.verifyPassword(PASS, a)).toBe(true);
    expect(await passwords.verifyPassword(PASS + "x", a)).toBe(false);
    expect(await passwords.verifyPassword(PASS, "plain-text")).toBe(false);
  });

  it("short, famous, repeated and phone-number passwords are refused", () => {
    const why = (p: unknown) => { try { passwords.checkNewPassword(p, PHONE); return "ok"; } catch (e) { return (e as { code: string }).code; } };
    expect(why("short1")).toBe("password_short");
    expect(why(undefined)).toBe("password_short");
    expect(why("x".repeat(129))).toBe("password_long");
    expect(why("password123")).toBe("password_weak");
    expect(why("aaaaaaaaaa")).toBe("password_weak");
    expect(why("9876543210")).toBe("password_weak");
    expect(why("+919876543210")).toBe("password_weak");
    expect(why(PASS)).toBe("ok");
  });
});

describe("sign-up and sign-in with a password", () => {
  it("creates the account, keeps no plain password anywhere, and signs in again however the number is written", async () => {
    const before = profiles().length;
    const a = await join();
    expect(a.home).toBe("/c");
    expect(profiles()).toHaveLength(before + 1);
    expect(a.profile.demo).toBe(false);
    expect(fs.readFileSync(tmp, "utf8")).not.toContain(PASS);
    expect((await login({ phone: "9876543210" })).profile.id).toBe(a.profile.id);
    expect(store.read().audit.some((x) => x.action === "account_created" && x.entityId === a.profile.id)).toBe(true);
  });

  it("a wrong password and an unknown number get the same answer", async () => {
    await join();
    expect(await code(login({ password: "not-the-password" }))).toBe("wrong_credentials");
    expect(await code(login({ phone: "+91 91111 22222" }))).toBe("wrong_credentials");
    expect(await code(login({ password: "" }))).toBe("password_missing");
    expect(await code(login({ password: "123456" }))).toBe("wrong_credentials"); // the old demo code opens nothing
  });

  it("a ready-made demo account has no password, so its number cannot be used to get in", async () => {
    expect(await code(login({ phone: "+91 90000 00010", password: "123456" }))).toBe("wrong_credentials");
  });

  it("locks a number for a while after five wrong passwords, even for the right one", async () => {
    await join();
    for (let i = 0; i < 5; i++) expect(await code(login({ password: "wrong-password" }))).toBe("wrong_credentials");
    expect(await code(login())).toBe("too_many_attempts");
  });

  it("one number can have an account on each side, and each side has its own password", async () => {
    const c = await join();
    const v = await join({ role: "vendor", password: "Another-pass-77" });
    expect(v.profile.id).not.toBe(c.profile.id);
    expect(v.home).toBe("/v/onboarding");
    expect((await join({ role: "ngo" })).home).toBe("/n/onboarding");
    expect(await code(login({ role: "vendor" }))).toBe("wrong_credentials");
    expect((await login({ role: "vendor", password: "Another-pass-77" })).profile.id).toBe(v.profile.id);
    expect(await code(join())).toBe("already_registered");
  });

  it("validates the name, the number and the side; admin can never be chosen", async () => {
    expect(await code(join({ name: "A" }))).toBe("name_required");
    expect(await code(join({ phone: "12345" }))).toBe("phone_invalid");
    expect(await code(join({ role: "admin" }))).toBe("forbidden");
    expect(await code(join({ role: "wizard" }))).toBe("role_invalid");
    expect(await code(login({ role: "admin" }))).toBe("forbidden");
  });
});

describe("sessions", () => {
  it("are signed, expire, and cannot be altered", () => {
    const now = Date.now(), token = session.signSession("u_priya", now);
    expect(session.verifySession(token, now)).toMatchObject({ userId: "u_priya", issuedAt: now });
    expect(session.verifySession(token.replace("u_priya", "u_admin"), now)).toBeNull();
    expect(session.verifySession(token, now + session.SESSION_SECONDS * 1000 + 1)).toBeNull();
    expect(session.verifySession("u_priya.abc", now)).toBeNull();
    expect(session.signSession("u_priya", now)).not.toBe(token); // every sign-in is its own session
  });

  it("signing out, or changing the password, ends them on the server", async () => {
    const now = Date.now();
    expect(await credentials.sessionEnded("u_x", "s1", now)).toBe(false);
    await credentials.endSession("s1", now + 60_000);
    expect(await credentials.sessionEnded("u_x", "s1", now)).toBe(true);
    expect(await credentials.sessionEnded("u_x", "s2", now)).toBe(false);
    await credentials.setCredential("u_x", await passwords.hashPassword(PASS), now + 5000);
    expect(await credentials.sessionEnded("u_x", "s2", now)).toBe(true); // began before the change
    expect(await credentials.sessionEnded("u_x", "s3", now + 6000)).toBe(false);
  });
});

describe("demo Skip", () => {
  it("signs in as the approved demo account for each side and lands on the right home", async () => {
    const c = await auth.skipLogin("customer");
    expect(c.profile.id).toBe("u_priya");
    expect(c.home).toBe("/c");
    const v = await auth.skipLogin("vendor");
    expect(v.profile.id).toBe("u_ravi");
    expect(v.home).toBe("/v");
    const n = await auth.skipLogin("ngo");
    expect(n.profile.id).toBe("u_joseph");
    expect(n.home).toBe("/n");
    // the Skip personas must be approved, or the flow wouldn't work straight away
    const db = store.read();
    expect(db.vendors.find((x) => x.ownerId === "u_ravi")!.status).toBe("Approved");
    expect(db.ngos.find((x) => x.ownerId === "u_joseph")!.status).toBe("Approved");
  });

  it("is audit-logged, and refuses admin or unknown sides", async () => {
    await auth.skipLogin("customer");
    expect(store.read().audit.some((x) => x.action === "demo_skip_login" && x.entityId === "u_priya")).toBe(true);
    await expect(auth.skipLogin("admin")).rejects.toMatchObject({ code: "forbidden" });
    await expect(auth.skipLogin("nope")).rejects.toMatchObject({ code: "role_invalid" });
  });
});
