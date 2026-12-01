/**
 * End-to-end check, in real Chrome against a production build, that the demo account is protected by Google: a stand-in Google (login page, token endpoint, signing keys)
 * checks the client secret and the PKCE verifier the way Google does. Only an approved, verified address gets in; the access code and forged answers do not.
 * Usage: npm run build && npx tsx scripts/e2e-google.ts          Screenshots go to $SHOTS (default /tmp/sap-google-shots).
 */
import fs from "node:fs";
import http from "node:http";
import crypto from "node:crypto";
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-google-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const MOCK = 3393;
const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "mock-1", alg: "RS256", use: "sig" };
let user = { email: "owner@example.com", verified: true };
const codes = new Map<string, { nonce: string; challenge: string; user: typeof user }>();
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const mock = http.createServer((req, res) => {
  const u = new URL(req.url!, `http://127.0.0.1:${MOCK}`);
  let body = ""; req.on("data", (d) => (body += d)); req.on("end", () => {
    if (u.pathname === "/certs") { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ keys: [jwk] })); return; }
    if (u.pathname === "/auth") { // "the Google login page": agrees at once
      if (u.searchParams.get("client_id") !== "mock-client" || u.searchParams.get("code_challenge_method") !== "S256") { res.statusCode = 400; res.end("bad request"); return; }
      const code = crypto.randomBytes(8).toString("hex");
      codes.set(code, { nonce: u.searchParams.get("nonce")!, challenge: u.searchParams.get("code_challenge")!, user: { ...user } });
      const back = new URL(u.searchParams.get("redirect_uri")!); back.searchParams.set("code", code); back.searchParams.set("state", u.searchParams.get("state")!);
      res.statusCode = 302; res.setHeader("location", back.toString()); res.end(); return;
    }
    if (u.pathname === "/token") {
      const f = new URLSearchParams(body); const c = codes.get(f.get("code") ?? "");
      if (!c || f.get("client_secret") !== "mock-secret" || crypto.createHash("sha256").update(f.get("code_verifier") ?? "").digest("base64url") !== c.challenge) { res.statusCode = 400; res.end("{}"); return; }
      codes.delete(f.get("code")!);
      const h = b64({ alg: "RS256", kid: "mock-1", typ: "JWT" }), p = b64({ iss: "https://mock.google.test", aud: "mock-client", sub: "g-1", email: c.user.email, email_verified: c.user.verified, nonce: c.nonce, exp: Math.floor(Date.now() / 1000) + 600 });
      res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ id_token: `${h}.${p}.${crypto.sign("RSA-SHA256", Buffer.from(`${h}.${p}`), privateKey).toString("base64url")}` })); return;
    }
    res.statusCode = 404; res.end();
  });
});

(async () => {
  await new Promise<void>((r) => mock.listen(MOCK, "127.0.0.1", r));
  const srv = await startServer(3394, "e2e-google", {
    DEMO_ACCESS_CODE: "demo-test-code", ADMIN_PASSCODE: "local-test-passcode", WEATHER_DISABLE: "1",
    GOOGLE_CLIENT_ID: "mock-client", GOOGLE_CLIENT_SECRET: "mock-secret", DEMO_GOOGLE_EMAILS: "Owner@Example.com, second@example.com",
    GOOGLE_AUTH_URL: `http://127.0.0.1:${MOCK}/auth`, GOOGLE_TOKEN_URL: `http://127.0.0.1:${MOCK}/token`, GOOGLE_CERTS_URL: `http://127.0.0.1:${MOCK}/certs`, GOOGLE_ISSUER: "https://mock.google.test",
  });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", headless: true });
  const base = srv.base;
  const fresh = async (w = 1200) => { const c = await browser.newContext({ viewport: { width: w, height: 900 }, locale: "en-IN" }); return { c, p: await c.newPage() }; };
  const post = async (c: Awaited<ReturnType<typeof fresh>>["c"], url: string, data: unknown) => (await (await c.request.post(base + url, { data })).json()) as { ok: boolean; code?: string };
  try {
    const S = await fresh(); const p = S.p;
    await p.goto(base + "/signin", { waitUntil: "networkidle" });
    ok((await p.getByTestId("google-button").isVisible()) && (await p.getByLabel("Access code").count()) === 0 && (await p.getByRole("button", { name: /Priya/ }).count()) === 0, "the demo account asks for Google: no code box, no accounts listed");
    await p.screenshot({ path: `${SHOTS}/01-locked.png`, fullPage: true });
    ok((await post(S.c, "/api/auth/demo", { userId: "u_priya" })).code === "demo_google" && (await post(S.c, "/api/auth/skip", { role: "vendor" })).code === "demo_google", "without Google no demo account opens");
    ok((await post(S.c, "/api/auth/demo-access", { code: "demo-test-code" })).code === "demo_google" && (await post(S.c, "/api/auth/demo-access", { code: "local-test-passcode" })).code === "demo_google", "the shared access code no longer works, nor the admin passcode");

    user = { email: "stranger@example.com", verified: true };
    await p.getByTestId("google-button").click(); await p.waitForURL(/demo=denied/, { timeout: 20000 });
    ok(await p.getByText("That Google account is not approved", { exact: false }).isVisible() && (await post(S.c, "/api/auth/demo", { userId: "u_priya" })).code === "demo_google", "a Google account that is not on the list is refused");
    await p.screenshot({ path: `${SHOTS}/02-denied.png`, fullPage: true });
    user = { email: "owner@example.com", verified: false };
    await p.getByTestId("google-button").click(); await p.waitForURL(/demo=failed/, { timeout: 20000 }); ok(true, "an address Google has not verified is refused");
    const forged = await S.c.request.get(`${base}/api/auth/google/callback?code=abc&state=forged`, { maxRedirects: 0 });
    ok(/demo=failed/.test(forged.headers()["location"] ?? ""), "a forged answer (wrong state) is refused");
    const fake = await fresh(); await fake.c.addCookies([{ name: "sap_demo", value: Buffer.from(JSON.stringify({ demoEmail: "owner@example.com", exp: Date.now() + 60000 })).toString("base64url") + ".deadbeef", url: base }]);
    ok((await post(fake.c, "/api/auth/demo", { userId: "u_priya" })).code === "demo_google", "a made-up cookie is refused");

    user = { email: "owner@example.com", verified: true };
    await p.getByTestId("google-button").click(); await p.getByText("Opened with Google as owner@example.com").waitFor({ timeout: 20000 }); ok(true, "an approved account opens the demo account");
    await p.screenshot({ path: `${SHOTS}/03-open.png`, fullPage: true });
    await p.getByRole("button", { name: /Priya/ }).click(); await p.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "one click then signs in as the demo customer");
    ok((await post(S.c, "/api/auth/skip", { role: "vendor" })).ok, "and the other sides open too");
    const other = await fresh(360); await other.p.goto(base + "/signin", { waitUntil: "networkidle" });
    ok(await other.p.getByTestId("google-button").isVisible(), "another browser is still locked");
    ok(((await other.p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")) as number) <= 1, "the page fits a phone");
    console.log("\nALL PASSED. Screenshots:", SHOTS);
  } finally { await browser.close().catch(() => undefined); await srv.stop(); mock.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
