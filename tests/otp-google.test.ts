import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = path.join(os.tmpdir(), `sap-otp-test-${process.pid}.json`);
process.env.DEMO_DB_PATH = tmp;
const store = await import("@/lib/store");
const { buildSeed } = await import("@/lib/seed");
const { toE164, normalizePhone } = await import("@/lib/phone");
const otp = await import("@/lib/otp");
const auth = await import("@/lib/auth");
const google = await import("@/lib/google");

const ENV = ["SMS_SIGNIN", "SMS_PROVIDER", "SMS_WEBHOOK_URL", "DATA_MODE", "OTP_TTL_SECONDS", "OTP_RESEND_SECONDS", "OTP_ALLOW_DEMO_CODE", "OTP_MAX_PER_PHONE_HOUR", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_CERTS_URL", "GOOGLE_ISSUER", "SESSION_SECRET"];
const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
const sent: { to: string; text: string; otp?: string }[] = [];
const realFetch = globalThis.fetch;
/** a phone: every text the app sends is captured here, so a test can read the code the way a person reads their phone */
const phoneInbox = () => { process.env.SMS_SIGNIN = "on"; process.env.SMS_PROVIDER = "webhook"; process.env.SMS_WEBHOOK_URL = "http://sms.test/send"; sent.length = 0; };
const codeFrom = (i = sent.length - 1) => /\b(\d{6})\b/.exec(sent[i].text)![1];
beforeEach(async () => {
  process.env.SESSION_SECRET = "test-secret-for-otp";
  delete process.env.DATA_MODE; delete process.env.OTP_ALLOW_DEMO_CODE; delete process.env.OTP_TTL_SECONDS; delete process.env.OTP_RESEND_SECONDS; delete process.env.OTP_MAX_PER_PHONE_HOUR;
  delete process.env.SMS_SIGNIN; delete process.env.SMS_PROVIDER; delete process.env.SMS_WEBHOOK_URL;
  otp.resetOtpMemory(); sent.length = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (String(url).startsWith("http://sms.test/")) { sent.push(JSON.parse(String(init?.body))); return new Response("{}", { status: 200 }); }
    return realFetch(url, init);
  });
  if (fs.existsSync(tmp)) fs.rmSync(tmp);
  await store.resetStore(buildSeed(Date.now()));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); for (const k of ENV) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

describe("texting is switched on deliberately", () => {
  it("provider settings alone keep the demo code; SMS_SIGNIN=on with a provider sends real codes", () => {
    process.env.SMS_PROVIDER = "webhook"; process.env.SMS_WEBHOOK_URL = "http://sms.test/send";
    expect(otp.otpMode()).toBe("demo");
    process.env.SMS_SIGNIN = "on"; expect(otp.otpMode()).toBe("real");
    delete process.env.SMS_PROVIDER; delete process.env.SMS_WEBHOOK_URL; expect(otp.otpMode()).toBe("demo");
  });
});

describe("phone numbers", () => {
  it("reads Indian numbers in every common spelling, and refuses things that cannot be a mobile", () => {
    for (const s of ["9876543210", "+91 98765 43210", "91 9876543210", "09876543210", "+919876543210", "98765-43210"]) expect(toE164(s)).toBe("+919876543210");
    expect(toE164("5876543210")).toBeNull();   // an Indian mobile starts with 6 to 9
    expect(toE164("12345")).toBeNull(); expect(toE164("")).toBeNull(); expect(toE164("+91 12345")).toBeNull();
    expect(toE164("+44 7700 900123")).toBe("+447700900123"); // another country is kept as typed
    expect(normalizePhone("+91 98765 43210")).toBe(normalizePhone("9876543210"));
  });
});

describe("a real code, sent by text", () => {
  it("sends 6 random digits by text (with the Android auto-fill tail), keeps only a hash, and the right code works once", async () => {
    phoneInbox(); process.env.SITE_HOST = "example.app";
    expect(otp.otpMode()).toBe("real");
    const r = await otp.sendOtp({ phone: "98765 43210", purpose: "register", role: "customer" });
    expect(r).toMatchObject({ phone: "+919876543210", mode: "real", expiresInSeconds: 300, resendAfterSeconds: 30 });
    expect(sent).toHaveLength(1); expect(sent[0].to).toBe("+919876543210"); expect(sent[0].text).toMatch(/^\d{6} is your Save a Plate code/); expect(sent[0].text).toContain(`@example.app #${codeFrom()}`);
    expect(JSON.stringify(Array.from((globalThis as unknown as { __sapOtp: unknown[] }).__sapOtp))).not.toContain(codeFrom()); // the code itself is never stored
    await expect(otp.verifyOtp("9876543210", "123456")).rejects.toMatchObject({ code: "otp_wrong" }); // (unless the random code happens to be that)
    await expect(otp.verifyOtp("9876543210", codeFrom())).resolves.toEqual({ phone: "+919876543210" });
    await expect(otp.verifyOtp("9876543210", codeFrom())).rejects.toMatchObject({ code: "otp_missing" }); // used up
    delete process.env.SITE_HOST;
  });
  it("the codes are random: 200 codes have no repeats beyond chance and use every digit", async () => {
    phoneInbox(); process.env.OTP_RESEND_SECONDS = "1"; process.env.OTP_MAX_PER_PHONE_HOUR = "100000";
    const seen = new Set<string>(); const digits = new Set<string>();
    vi.useFakeTimers({ toFake: ["Date"] });
    for (let i = 0; i < 200; i++) { vi.setSystemTime(Date.now() + 2000); await otp.sendOtp({ phone: "9876543210", purpose: "signin" }); seen.add(codeFrom()); for (const d of codeFrom()) digits.add(d); }
    expect(seen.size).toBeGreaterThan(190); expect(digits.size).toBe(10);
  });
  it("a wrong code says how many tries are left, five wrong tries lock the code (even the right one), and a new code starts fresh", async () => {
    phoneInbox(); process.env.OTP_RESEND_SECONDS = "1"; vi.useFakeTimers({ toFake: ["Date"] });
    await otp.sendOtp({ phone: "9876543210", purpose: "register" }); const good = codeFrom(); const wrong = good === "000000" ? "111111" : "000000";
    for (const left of [4, 3, 2, 1]) await expect(otp.verifyOtp("9876543210", wrong)).rejects.toMatchObject({ code: "otp_wrong", vars: { left } });
    await expect(otp.verifyOtp("9876543210", wrong)).rejects.toMatchObject({ code: "otp_locked" });
    await expect(otp.verifyOtp("9876543210", good)).rejects.toMatchObject({ code: "otp_locked" }); // guessing cannot continue by luck
    vi.setSystemTime(Date.now() + 2000); await otp.sendOtp({ phone: "9876543210", purpose: "register" });
    await expect(otp.verifyOtp("9876543210", good)).rejects.toMatchObject({ code: "otp_wrong" }); // the old code died with the new one
    await expect(otp.verifyOtp("9876543210", codeFrom())).resolves.toBeTruthy();
  });
  it("a code expires", async () => {
    phoneInbox(); process.env.OTP_TTL_SECONDS = "60"; vi.useFakeTimers({ toFake: ["Date"] });
    await otp.sendOtp({ phone: "9876543210", purpose: "signin" }); vi.setSystemTime(Date.now() + 61_000);
    await expect(otp.verifyOtp("9876543210", codeFrom())).rejects.toMatchObject({ code: "otp_expired" });
  });
  it("asking again too soon is refused with the seconds to wait; too many an hour are refused; one number cannot use another's code", async () => {
    phoneInbox(); vi.useFakeTimers({ toFake: ["Date"] });
    await otp.sendOtp({ phone: "9876543210", purpose: "signin" });
    await expect(otp.sendOtp({ phone: "9876543210", purpose: "signin" })).rejects.toMatchObject({ code: "otp_too_soon", status: 429 });
    for (let i = 0; i < 4; i++) { vi.setSystemTime(Date.now() + 31_000); await otp.sendOtp({ phone: "9876543210", purpose: "signin" }); }
    vi.setSystemTime(Date.now() + 31_000);
    await expect(otp.sendOtp({ phone: "9876543210", purpose: "signin" })).rejects.toMatchObject({ code: "otp_limit" }); // 5 an hour
    await otp.sendOtp({ phone: "9123456780", purpose: "signin" }); // another number is unaffected
    await expect(otp.verifyOtp("9876543210", codeFrom())).rejects.toBeTruthy(); // that is the other number's code
  });
  it("per network address too: many numbers from one address are cut off", async () => {
    phoneInbox(); vi.useFakeTimers({ toFake: ["Date"] });
    for (let i = 0; i < 20; i++) await otp.sendOtp({ phone: `98765432${String(10 + i)}`, purpose: "signin", ipHash: "same-address" });
    await expect(otp.sendOtp({ phone: "9876543299", purpose: "signin", ipHash: "same-address" })).rejects.toMatchObject({ code: "otp_limit" });
    await expect(otp.sendOtp({ phone: "9876543299", purpose: "signin", ipHash: "another-address" })).resolves.toBeTruthy();
  });
  it("a text that cannot be sent is reported plainly and leaks no provider detail", async () => {
    process.env.SMS_SIGNIN = "on"; process.env.SMS_PROVIDER = "webhook"; process.env.SMS_WEBHOOK_URL = "http://sms.test/send";
    vi.stubGlobal("fetch", async () => new Response("provider says: account suspended, key abc123", { status: 500 }));
    await expect(otp.sendOtp({ phone: "9876543210", purpose: "signin" })).rejects.toMatchObject({ code: "sms_failed", status: 502, message: expect.not.stringContaining("abc123") });
  });
  it("a bad number is refused before anything is sent", async () => {
    phoneInbox(); await expect(otp.sendOtp({ phone: "12345", purpose: "signin" })).rejects.toMatchObject({ code: "phone_invalid" }); expect(sent).toHaveLength(0);
  });
});

describe("demo mode is only ever demo mode", () => {
  it("with no SMS provider the code is the fixed 123456, nothing is sent, and wrong guesses are limited", async () => {
    expect(otp.otpMode()).toBe("demo");
    expect(await otp.sendOtp({ phone: "9876543210", purpose: "signin" })).toMatchObject({ mode: "demo" });
    await expect(otp.verifyOtp("9876543210", "123456")).resolves.toBeTruthy();
    for (let i = 0; i < 8; i++) await expect(otp.verifyOtp("9811111111", "000000")).rejects.toMatchObject({ code: "otp_wrong" });
    await expect(otp.verifyOtp("9811111111", "000000")).rejects.toMatchObject({ code: "rate_limited" });
  });
  it("with a provider, 123456 stops working (unless OTP_ALLOW_DEMO_CODE=1 on purpose)", async () => {
    phoneInbox(); await otp.sendOtp({ phone: "9876543210", purpose: "signin" });
    if (codeFrom() !== "123456") await expect(otp.verifyOtp("9876543210", "123456")).rejects.toMatchObject({ code: "otp_wrong" });
    process.env.OTP_ALLOW_DEMO_CODE = "1"; await expect(otp.verifyOtp("9876543210", "123456")).resolves.toBeTruthy();
  });
  it("in production with no provider, sign-in by text is refused (it never pretends)", async () => {
    process.env.DATA_MODE = "production"; expect(otp.otpMode()).toBe("off");
    await expect(otp.sendOtp({ phone: "9876543210", purpose: "signin" })).rejects.toMatchObject({ code: "sms_off", status: 503 });
    await expect(otp.verifyOtp("9876543210", "123456")).rejects.toMatchObject({ code: "sms_off" });
  });
});

describe("one number, one account per side", () => {
  it("creating an account with a number that has one says 'you already have an account'; signing in with none says so; another side is a separate account", async () => {
    const a = await auth.registerAccount({ name: "Asha Rao", phone: "+91 98765 43210", role: "customer" });
    expect(a.profile).toMatchObject({ role: "customer", demo: true }); // (demo mode: made with the simulated code)
    await expect(auth.checkAccountRules({ phone: "9876543210", role: "customer", mode: "register" })).rejects.toMatchObject({ code: "already_registered", message: expect.stringContaining("already have an account") });
    await expect(auth.checkAccountRules({ phone: "9876543210", role: "vendor", mode: "register" })).resolves.toBeUndefined();
    await expect(auth.checkAccountRules({ phone: "9876543210", role: "ngo", mode: "signin" })).rejects.toMatchObject({ code: "no_account" });
    await expect(auth.checkAccountRules({ phone: "9000011111", role: "customer", mode: "signin" })).rejects.toMatchObject({ code: "no_account_customer" });
    await expect(auth.checkAccountRules({ phone: "9000011111", role: "vendor", mode: "signin" })).rejects.toMatchObject({ code: "no_account" });
    await expect(auth.checkAccountRules({ phone: "9876543210", role: "customer", mode: "signin" })).resolves.toBeUndefined();
    await expect(auth.checkAccountRules({ phone: "9000011111", role: "customer", mode: "register" })).resolves.toBeUndefined();
    await expect(auth.registerAccount({ name: "Again", phone: "9876543210", role: "customer" })).rejects.toMatchObject({ code: "already_registered" });
    await expect(auth.checkAccountRules({ phone: "9876543210", role: "admin", mode: "signin" })).rejects.toMatchObject({ code: "forbidden" });
    expect((await auth.signInExisting({ phone: "98765 43210", role: "customer" })).profile.id).toBe(a.profile.id);
    await expect(auth.signInExisting({ phone: "9000011111", role: "customer" })).rejects.toMatchObject({ code: "no_account_customer" });
    const shop = await auth.registerAccount({ name: "Asha Sells", phone: "9876543210", role: "vendor" });
    expect(shop.profile.id).not.toBe(a.profile.id);
    expect((await auth.signInExisting({ phone: "9876543210", role: "vendor" })).profile.id).toBe(shop.profile.id);
    expect((await auth.signInExisting({ phone: "9876543210", role: "customer" })).profile.id).toBe(a.profile.id);
    await expect(auth.registerAccount({ name: "Again", phone: "9876543210", role: "vendor" })).rejects.toMatchObject({ code: "already_registered" });
  });
  it("accounts made with a real code are not demo accounts (the demo sign-in shortcut can never open them)", async () => {
    phoneInbox(); const a = await auth.registerAccount({ name: "Real Person", phone: "9876543210", role: "customer" });
    expect(a.profile.demo).toBe(false);
  });
  it("an e-mail or Google identity can belong to only one account per side", async () => {
    const a = await auth.registerAccount({ name: "Gita", email: "Gita@Example.com", googleSub: "g-1", role: "customer" });
    expect(a.profile).toMatchObject({ email: "gita@example.com", googleSub: "g-1" }); expect(a.profile.phone).toBeUndefined();
    await expect(auth.registerAccount({ name: "Gita 2", email: "gita@example.com", googleSub: "g-2", role: "customer" })).rejects.toMatchObject({ code: "already_registered" });
    await expect(auth.registerAccount({ name: "Gita 3", googleSub: "g-1", role: "customer" })).rejects.toMatchObject({ code: "already_registered" });
    const charity = await auth.registerAccount({ name: "Gita 4", googleSub: "g-1", role: "ngo" });
    expect((await auth.findAccount({ role: "ngo", googleSub: "g-1" }))?.id).toBe(charity.profile.id);
    expect((await auth.findAccount({ role: "customer", googleSub: "g-1" }))?.id).toBe(a.profile.id); expect((await auth.findAccount({ role: "customer", email: "GITA@example.com" }))?.id).toBe(a.profile.id);
    expect(await auth.findAccount({ role: "vendor", googleSub: "g-1" })).toBeNull();
    expect((await auth.signInExisting({ googleSub: "g-1", role: "customer" })).profile.id).toBe(a.profile.id);
  });
  it("a phone account is linked to Google by the e-mail Google verified, once", async () => {
    const a = await auth.registerAccount({ name: "Hari", phone: "9811122233", email: "hari@example.com", role: "customer" });
    await auth.linkGoogle(a.profile.id, "g-77", "hari@example.com");
    expect((await auth.signInExisting({ googleSub: "g-77", role: "customer" })).profile.id).toBe(a.profile.id);
    const b = await auth.registerAccount({ name: "Indu", phone: "9811122244", role: "customer" });
    await expect(auth.linkGoogle(b.profile.id, "g-77", "x@example.com")).rejects.toMatchObject({ code: "google_conflict" });
  });
});

describe("Google's identity token is checked the way Google documents", () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" };
  const other = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const token = (claims: Record<string, unknown>, key = privateKey, kid = "k1", alg = "RS256") => {
    const h = b64({ alg, kid, typ: "JWT" }), p = b64({ iss: "https://accounts.google.com", aud: "client-id", sub: "123", email: "Ann@Example.com", email_verified: true, name: "Ann", nonce: "N1", exp: Math.floor(Date.now() / 1000) + 600, ...claims });
    return `${h}.${p}.${crypto.sign("RSA-SHA256", Buffer.from(`${h}.${p}`), key).toString("base64url")}`;
  };
  beforeEach(() => {
    process.env.GOOGLE_CLIENT_ID = "client-id"; process.env.GOOGLE_CLIENT_SECRET = "secret"; process.env.GOOGLE_CERTS_URL = "http://google.test/certs";
    vi.stubGlobal("fetch", async (url: string) => (String(url) === "http://google.test/certs" ? new Response(JSON.stringify({ keys: [jwk] })) : realFetch(url)));
  });
  it("accepts a good token and returns who it is", async () => { expect(await google.verifyIdToken(token({}), "N1")).toEqual({ sub: "123", email: "ann@example.com", emailVerified: true, name: "Ann" }); });
  it("refuses a wrong nonce, audience, issuer, expiry, signature, unknown key, other algorithm and an unverified e-mail", async () => {
    const bad = (t: string) => expect(google.verifyIdToken(t, "N1")).rejects.toBeInstanceOf(google.GoogleError);
    await bad(token({ nonce: "other" })); await bad(token({ aud: "someone-else" })); await bad(token({ iss: "https://evil.example" })); await bad(token({ exp: Math.floor(Date.now() / 1000) - 3600 }));
    await bad(token({}, other.privateKey)); await bad(token({}, privateKey, "nope")); await bad(token({}, privateKey, "k1", "HS256")); await bad("a.b"); await bad(token({ sub: undefined as never }));
    await expect(google.verifyIdToken(token({ email_verified: false }), "N1")).rejects.toMatchObject({ code: "email_unverified" });
  });
  it("the state cookie cannot be forged or reused after it expires", () => {
    const v = google.seal({ a: 1 }, 600); expect(google.unseal(v)).toMatchObject({ a: 1 });
    expect(google.unseal(v.slice(0, -2) + "xx")).toBeNull(); expect(google.unseal(v.replace(/^[^.]+/, google.seal({ a: 2 }, 600).split(".")[0]))).toBeNull(); expect(google.unseal(undefined)).toBeNull();
    vi.useFakeTimers({ toFake: ["Date"] }); const w = google.seal({ a: 1 }, 10); vi.setSystemTime(Date.now() + 11_000); expect(google.unseal(w)).toBeNull();
  });
  it("the start address carries state, nonce and a PKCE challenge, and never the secret", () => {
    const { url, cookie } = google.startFlow({ role: "vendor", mode: "register", origin: "https://site.example" });
    const u = new URL(url), q = u.searchParams;
    expect(q.get("client_id")).toBe("client-id"); expect(q.get("redirect_uri")).toBe("https://site.example/api/auth/google/callback"); expect(q.get("code_challenge_method")).toBe("S256"); expect(q.get("scope")).toBe("openid email profile");
    expect(url).not.toContain("secret"); const flow = google.unseal<{ state: string; nonce: string; verifier: string }>(cookie)!;
    expect(q.get("state")).toBe(flow.state); expect(q.get("nonce")).toBe(flow.nonce); expect(q.get("code_challenge")).toBe(crypto.createHash("sha256").update(flow.verifier).digest("base64url"));
  });
});
