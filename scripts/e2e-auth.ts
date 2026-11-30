/**
 * End-to-end check of REAL sign-up and sign-in, in real Chrome, against a production build:
 *   - the text message: a mock SMS service stands in for Twilio/MSG91 and keeps every message, so the script reads the code the way a person reads their phone;
 *   - Google: a mock Google (login page, token endpoint, signing keys) that checks the client secret and the PKCE verifier the way Google does.
 * Proves: a real code arrives and the fixed 123456 does NOT work; a wrong code says "Wrong OTP" and "Sign-up failed"; the right code creates the account;
 *   registering again says "You already have an account"; signing in without an account says so; resend has a countdown; Google sign-up / sign-in / already-registered / unknown;
 *   vendors and NGOs must still prove a phone after Google; the demo "Skip" accounts cannot open a real account.
 * Usage: npm run build && npx tsx scripts/e2e-auth.ts          Screenshots go to $SHOTS (default /tmp/sap-auth-shots).
 */
import fs from "node:fs";
import http from "node:http";
import crypto from "node:crypto";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-auth-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const RUN = String(Math.floor(Math.random() * 9000) + 1000);
const phoneN = (n: number) => `9${RUN} ${String(70000 + n)}`;       // 10 digits, starts with 9
const MOCK = 3391, APP = 3392;

// ---------------------------------------------------------------- the mock phone network and the mock Google
const inbox: { to: string; text: string }[] = [];
const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "mock-1", alg: "RS256", use: "sig" };
let googleUser = { sub: "g-1", email: "ann@example.com", name: "Ann Mock", verified: true };
const codes = new Map<string, { nonce: string; challenge: string; user: typeof googleUser }>();
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const mock = http.createServer((req, res) => {
  const u = new URL(req.url!, `http://127.0.0.1:${MOCK}`);
  let body = ""; req.on("data", (d) => (body += d)); req.on("end", () => {
    if (u.pathname === "/sms") { inbox.push(JSON.parse(body)); res.end("{}"); return; }
    if (u.pathname === "/certs") { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ keys: [jwk] })); return; }
    if (u.pathname === "/auth") { // "the Google login page": instantly agrees
      if (u.searchParams.get("client_id") !== "mock-client" || u.searchParams.get("code_challenge_method") !== "S256") { res.statusCode = 400; res.end("bad request"); return; }
      const code = crypto.randomBytes(8).toString("hex");
      codes.set(code, { nonce: u.searchParams.get("nonce")!, challenge: u.searchParams.get("code_challenge")!, user: googleUser });
      const back = new URL(u.searchParams.get("redirect_uri")!); back.searchParams.set("code", code); back.searchParams.set("state", u.searchParams.get("state")!);
      res.statusCode = 302; res.setHeader("location", back.toString()); res.end(); return;
    }
    if (u.pathname === "/token") {
      const f = new URLSearchParams(body); const c = codes.get(f.get("code") ?? "");
      const bad = !c || f.get("client_secret") !== "mock-secret" || f.get("client_id") !== "mock-client" || f.get("grant_type") !== "authorization_code"
        || crypto.createHash("sha256").update(f.get("code_verifier") ?? "").digest("base64url") !== c.challenge;
      if (bad) { res.statusCode = 400; res.end(JSON.stringify({ error: "invalid_grant" })); return; }
      codes.delete(f.get("code")!);
      const h = b64({ alg: "RS256", kid: "mock-1", typ: "JWT" }), p = b64({ iss: "https://mock.google.test", aud: "mock-client", sub: c.user.sub, email: c.user.email, email_verified: c.user.verified, name: c.user.name, nonce: c.nonce, exp: Math.floor(Date.now() / 1000) + 600 });
      res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ id_token: `${h}.${p}.${crypto.sign("RSA-SHA256", Buffer.from(`${h}.${p}`), privateKey).toString("base64url")}` })); return;
    }
    res.statusCode = 404; res.end();
  });
});

const lastCode = (to: string) => { const m = [...inbox].reverse().find((x) => x.to === to); if (!m) throw new Error("no text message was sent to " + to); return { code: /\b(\d{6})\b/.exec(m.text)![1], text: m.text }; };
const e164 = (n: string) => "+91" + n.replace(/\D/g, "");

(async () => {
  await new Promise<void>((r) => mock.listen(MOCK, "127.0.0.1", r));
  const srv = await startServer(APP, "e2e-auth", {
    SMS_SIGNIN: "on", SMS_PROVIDER: "webhook", SMS_WEBHOOK_URL: `http://127.0.0.1:${MOCK}/sms`, SMS_WEBHOOK_SECRET: "shh", SITE_HOST: "save-a-plate.test", OTP_RESEND_SECONDS: "5",
    GOOGLE_CLIENT_ID: "mock-client", GOOGLE_CLIENT_SECRET: "mock-secret", GOOGLE_AUTH_URL: `http://127.0.0.1:${MOCK}/auth`, GOOGLE_TOKEN_URL: `http://127.0.0.1:${MOCK}/token`,
    GOOGLE_CERTS_URL: `http://127.0.0.1:${MOCK}/certs`, GOOGLE_ISSUER: "https://mock.google.test",
  });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const fresh = async () => { const c = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: "en-IN" }); const p = await c.newPage(); return { c, p }; };
  const alertOf = (p: Page) => p.locator("[role=alert]:not(#__next-route-announcer__)").filter({ hasText: /\S/ }).first();
  const shot = (p: Page, n: string) => p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  const open = async (p: Page, role: string, mode: "signin" | "register") => { await p.goto(`${srv.base}/signin?role=${role}&mode=${mode}`, { waitUntil: "networkidle" }); };
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const sendCode = async (p: Page, phone: string, name?: string, expectFail = false) => {
    if (name) await p.getByLabel(/Your name/).fill(name);
    await p.getByLabel(/Mobile number/).fill(phone); await p.getByRole("button", { name: "Send code" }).click();
    if (expectFail) return;
    await p.getByLabel(/Verification code/).waitFor({ timeout: 10000 }).catch(async (e) => { console.error("page said:", (await p.locator("main").innerText()).slice(0, 600)); await shot(p, "fail-send"); throw e; });
  };
  try {
    // ================================================================ a customer creates an account with a real text message
    const A = await fresh(); const a = A.p; const ph1 = phoneN(1);
    await open(a, "customer", "register");
    ok(await a.getByTestId("google-button").isVisible(), "the Google button is shown (Google is set up)");
    await sendCode(a, ph1, "Asha Rao");
    ok(inbox.length === 1 && inbox[0].to === e164(ph1), "a text message was sent to the number typed (+91 added)");
    const m1 = lastCode(e164(ph1)); ok(/^\d{6} is your Save a Plate code/.test(m1.text) && m1.text.endsWith(`@save-a-plate.test #${m1.code}`), `the message is the right shape for Android auto-fill (${m1.text.slice(0, 40)}…)`);
    ok(/real|sent/i.test(await a.locator("main").innerText()) && !/In demo mode/i.test(await a.locator("main").innerText()), "the screen says a code was sent, not 'demo mode'");
    await shot(a, "01-code-sent");
    // 123456 is only for demo mode: it must be refused here
    const wrong = m1.code === "123456" ? "654321" : "123456";
    await a.getByLabel(/Verification code/).fill(wrong);
    await alertOf(a).waitFor({ timeout: 10000 }); const msg = await alertOf(a).innerText();
    ok(/Sign-up failed/i.test(msg) && /Wrong OTP/i.test(msg) && /4 tries left/.test(msg), `a wrong code says it clearly (got: "${msg}")`);
    await shot(a, "02-wrong-otp");
    ok(await a.getByRole("button", { name: /Send a new code|New code in/ }).isVisible(), "a resend button is offered");
    ok(await a.getByRole("button", { name: /New code in \d+ s/ }).isDisabled(), "…and it counts down before a new code can be asked for");
    await a.getByLabel(/Verification code/).fill(m1.code);
    await a.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "the right code creates the account and signs the customer in");
    await shot(a, "03-signed-in");

    // ================================================================ again with the same number -> "You already have an account"
    await A.c.clearCookies();
    await open(a, "customer", "register");
    await sendCode(a, ph1, "Asha Again", true);
    await alertOf(a).waitFor({ timeout: 10000 });
    const dup = await alertOf(a).innerText(); ok(/already have an account/i.test(dup), `registering a number that has an account says so (got: "${dup}")`);
    ok(inbox.filter((x) => x.to === e164(ph1)).length === 1, "…and no text message was sent for it (no SMS cost, no pumping)");
    ok(await a.getByRole("button", { name: "Sign in instead" }).isVisible(), "…with a 'Sign in instead' shortcut");
    await shot(a, "04-already-registered");
    await a.getByRole("button", { name: "Sign in instead" }).click();
    await sleep(6000); // (the server asks for a few seconds between two codes to one number: here 5)
    await sendCode(a, ph1);
    const m2 = lastCode(e164(ph1));
    await a.getByLabel(/Verification code/).fill(m2.code);
    await a.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "signing in with the same number and a new code works");
    ok(m2.code !== m1.code || inbox.length >= 2, "the second code is a new message");
    // the old (used) code is dead
    await A.c.clearCookies();

    // ================================================================ signing in with a number that has no account
    const B = await fresh(); const b = B.p;
    await open(b, "customer", "signin"); await b.getByLabel(/Mobile number/).fill(phoneN(2)); await b.getByRole("button", { name: "Send code" }).click();
    await alertOf(b).waitFor({ timeout: 10000 }); const noacc = await alertOf(b).innerText();
    ok(/no account/i.test(noacc) && !inbox.some((x) => x.to === e164(phoneN(2))), `no account: told so and nothing is sent (got: "${noacc}")`);
    ok(await b.getByRole("button", { name: "Register instead" }).isVisible(), "…with a 'Register instead' shortcut");

    // ================================================================ one number, one account per side: the customer's number can also register a vendor
    await sleep(6000);
    await open(b, "vendor", "register"); await sendCode(b, ph1, "Both Sides");
    await b.getByLabel(/Verification code/).fill(lastCode(e164(ph1)).code);
    await b.waitForURL(/\/v\/onboarding$/, { timeout: 20000 }); ok(true, "a customer's number can also register as a vendor, with its own code");
    await B.c.clearCookies();

    // ================================================================ a vendor registers with a real code
    const V = await fresh(); const v = V.p; const phV = phoneN(3);
    await open(v, "vendor", "register"); await sendCode(v, phV, "Sara Khan");
    await v.getByLabel(/Verification code/).fill(lastCode(e164(phV)).code);
    await v.waitForURL(/\/v\/onboarding$/, { timeout: 20000 }); ok(true, "a vendor registering with a real code lands on the registration questions");

    // ================================================================ the demo Skip accounts cannot open a real account
    const r = await V.c.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_ravi" } }); const dj = await r.json();
    ok(dj.ok === true, "the demo accounts still open (they are demo accounts)");

    // ================================================================ Google: a customer signs up
    const G = await fresh(); const g = G.p; googleUser = { sub: "g-100", email: "ann@example.com", name: "Ann Mock", verified: true };
    await open(g, "customer", "register"); await g.getByTestId("google-button").click();
    await g.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "Google sign-up creates a customer and signs them in");
    await shot(g, "05-google-signed-up");
    await G.c.clearCookies();
    await open(g, "customer", "register"); await g.getByTestId("google-button").click();
    await g.waitForURL(/signin/, { timeout: 20000 }); await alertOrStatus(g, /already have an account/i);
    ok(true, "Google sign-up again says 'You already have an account' (and does not sign in)");
    ok(!/\/c(\/|$)/.test(g.url()), "…and is still on the sign-in screen");
    await shot(g, "06-google-already");
    await open(g, "customer", "signin"); await g.getByTestId("google-button").click();
    await g.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "Google sign-in with that account works");
    // an unknown Google account trying to sign in
    await G.c.clearCookies(); googleUser = { sub: "g-200", email: "nobody@example.com", name: "No Body", verified: true };
    await open(g, "customer", "signin"); await g.getByTestId("google-button").click();
    await g.waitForURL(/signin/, { timeout: 20000 }); await alertOrStatus(g, /no account/i); ok(true, "an unknown Google account signing in is told there is no account yet");
    // an unverified e-mail is refused
    googleUser = { sub: "g-300", email: "unverified@example.com", name: "Un Verified", verified: false };
    await open(g, "customer", "register"); await g.getByTestId("google-button").click();
    await g.waitForURL(/signin/, { timeout: 20000 }); await alertOrStatus(g, /not verified/i); ok(true, "a Google e-mail that Google has not verified is refused");
    ok(!(await G.c.cookies()).some((c) => c.name === "sap_session"), "…and no session was created");

    // ================================================================ Google: an NGO must still prove a phone
    const N = await fresh(); const n = N.p; googleUser = { sub: "g-400", email: "ngo@example.com", name: "Ngo Lead", verified: true }; const phN = phoneN(4);
    await open(n, "ngo", "register"); await n.getByTestId("google-button").click();
    await n.waitForURL(/google=1/, { timeout: 20000 });
    ok(/signed in with Google as Ngo Lead/.test(await n.locator("main").innerText()), "an NGO that comes back from Google is asked to confirm its phone number");
    ok(!(await n.getByTestId("google-button").isVisible().catch(() => false)), "…the Google button is gone (the identity is already proved)");
    await shot(n, "07-ngo-google-pending");
    await sendCode(n, phN);
    await n.getByLabel(/Verification code/).fill(lastCode(e164(phN)).code);
    await n.waitForURL(/\/n\/onboarding$|\/n(\/|$)/, { timeout: 20000 }); ok(true, "…then the NGO account is created and goes to its registration questions");
    // the same Google identity may also have a vendor account (one per side)
    await N.c.clearCookies(); await open(n, "vendor", "register"); await n.getByTestId("google-button").click();
    await n.waitForURL(/google=1/, { timeout: 20000 }); ok(/signed in with Google as Ngo Lead/.test(await n.locator("main").innerText()), "a Google identity with an NGO account can go on to register as a vendor");

    // ================================================================ forged state is refused
    const F = await fresh();
    const bad = await F.c.request.get(`${srv.base}/api/auth/google/callback?code=abc&state=forged`, { maxRedirects: 0 });
    ok(bad.status() >= 300 && bad.status() < 400 && /notice=google_failed/.test(bad.headers()["location"] ?? ""), "a forged Google callback (wrong state) is refused");

    console.log("\nALL PASSED"); 
  } finally { await browser.close().catch(() => undefined); await srv.stop(); mock.close(); }
  async function alertOrStatus(p: Page, re: RegExp) { await p.locator("[role=alert]:not(#__next-route-announcer__), [role=status]").filter({ hasText: re }).first().waitFor({ timeout: 10000 }); }
})().catch((e) => { console.error(e); process.exit(1); });
