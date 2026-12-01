/**
 * End-to-end check of sign-up, sign-in and sign-out, in real Chrome, against a production build set up like the live site (demo access code and admin passcode on):
 *   - register with a mobile number and a password; short and weak passwords are refused; the same number again says "already have an account";
 *   - the old demo code opens nothing; a wrong password and an unknown number get the same answer; five wrong tries lock the number for a while;
 *   - "Sign out" ends the session on the server: a copy of the cookie stops working; changing the password signs other browsers out;
 *   - the demo accounts are closed without the access code, the admin without the admin passcode; only the admin may move the demo clock.
 * Usage: npm run build && npx tsx scripts/e2e-auth.ts          Screenshots go to $SHOTS (default /tmp/sap-auth-shots).
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-auth-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const CODE = "demo-test-code", ADMIN = "local-test-passcode", PASS = "Mango-tree-42", NEXT = "River-stone-81"; // test values for the server this script starts

(async () => {
  const srv = await startServer(3392, "e2e-auth", { DEMO_ACCESS_CODE: CODE, ADMIN_PASSCODE: ADMIN, WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", headless: true });
  const base = srv.base;
  const fresh = async (w = 1200, h = 900) => { const c = await browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN" }); return { c, p: await c.newPage() }; };
  type Ctx = Awaited<ReturnType<typeof fresh>>["c"];
  const post = async (c: Ctx, url: string, data: unknown) => { const r = await c.request.post(base + url, { data }); return { status: r.status(), ...((await r.json()) as { ok: boolean; code?: string; error?: string }) }; };
  const alertText = async (p: Page) => { const a = p.locator("[role=alert]:not(#__next-route-announcer__)").filter({ hasText: /\S/ }).first(); await a.waitFor({ timeout: 10000 }); return a.innerText(); };
  const shot = (p: Page, n: string) => p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  const open = (p: Page, role: string, mode: "signin" | "register") => p.goto(`${base}/signin?role=${role}&mode=${mode}`, { waitUntil: "networkidle" });
  const submit = (p: Page, name: "Sign in" | "Create account") => p.locator("form").getByRole("button", { name }).click();
  const password = (p: Page) => p.getByLabel("Password", { exact: true });
  const signOut = async (p: Page) => { await p.getByRole("button", { name: /Account/ }).click(); await p.getByRole("button", { name: "Sign out" }).first().click(); await p.waitForURL(/\/signin/, { timeout: 20000 }); };
  try {
    // ================================================================ a customer creates an account
    const A = await fresh(); const a = A.p; const phone = "+91 98111 22334";
    await open(a, "customer", "register");
    ok((await a.getByRole("button", { name: /Send code/ }).count()) === 0 && (await a.getByTestId("google-button").count()) === 0, "there is no demo code and no half-working Google button");
    const create = a.locator("form").getByRole("button", { name: "Create account" });
    await a.getByLabel("Your name").fill("Asha Rao"); await a.getByLabel(/Mobile number/).fill(phone); await password(a).fill("short");
    ok(await create.isDisabled(), "a password under 8 characters cannot be sent");
    await password(a).fill("password123"); await submit(a, "Create account"); ok(/too easy to guess/.test(await alertText(a)), "a famous password is refused with a clear message");
    ok((await password(a).getAttribute("type")) === "password", "the password is hidden while typing");
    await a.getByRole("button", { name: "Show password" }).click(); ok((await password(a).getAttribute("type")) === "text", "...and can be shown");
    await password(a).fill(PASS); await shot(a, "01-register"); await submit(a, "Create account");
    await a.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "a good password creates the account and signs the customer in");
    ok(!fs.readFileSync(srv.db, "utf8").includes(PASS) && /scrypt\$/.test(fs.readFileSync(srv.db, "utf8")), "the password is stored only as a scrypt hash");
    const cookie = (await A.c.cookies()).find((c) => c.name === "sap_session")!;
    ok(cookie.httpOnly && cookie.sameSite === "Lax", "the session cookie is HttpOnly and SameSite=Lax");

    // ================================================================ sign out really signs out
    await a.goto(base + "/c/you", { waitUntil: "networkidle" }); await shot(a, "02-signed-in");
    await signOut(a); ok(true, "the account menu has 'Sign out'");
    const thief = await fresh(); await thief.c.addCookies([cookie]); await thief.p.goto(base + "/c/orders"); ok(/\/signin/.test(thief.p.url()), "a copy of the old cookie no longer works after signing out");

    // ================================================================ signing in
    await open(a, "customer", "register");
    await a.getByLabel("Your name").fill("Someone Else"); await a.getByLabel(/Mobile number/).fill(phone); await password(a).fill(PASS); await submit(a, "Create account");
    ok(/already have an account/i.test(await alertText(a)), "registering the same number again says so");
    await a.getByRole("button", { name: "Sign in instead" }).click();
    await a.getByLabel(/Mobile number/).fill(phone); await password(a).fill("123456"); await submit(a, "Sign in");
    const wrong = await alertText(a); ok(/Wrong mobile number or password/.test(wrong), "the old demo code 123456 opens nothing");
    const unknown = await post((await fresh()).c, "/api/auth/signup", { mode: "signin", role: "customer", phone: "+91 97000 00001", password: PASS });
    ok(unknown.error === wrong, "an unknown number gets exactly the same answer as a wrong password");
    ok((await post((await fresh()).c, "/api/auth/signup", { mode: "signin", role: "customer", phone: "+91 90000 00010", password: "123456" })).code === "wrong_credentials", "a demo account's number cannot be used to get in");
    await password(a).fill(PASS); await submit(a, "Sign in"); await a.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "the right password signs in");

    // ================================================================ changing the password signs other browsers out
    const B = await fresh(); await post(B.c, "/api/auth/signup", { mode: "signin", role: "customer", phone, password: PASS });
    await B.p.goto(base + "/account"); ok(/\/account/.test(B.p.url()), "the same person is signed in on a second browser");
    await a.goto(base + "/account", { waitUntil: "networkidle" });
    const form = a.locator("form[aria-labelledby=acct-pass-h]");
    await form.getByLabel("Current password").fill("not-my-password"); await form.getByLabel("New password").fill(NEXT); await form.getByRole("button", { name: "Change password" }).click();
    ok(/current password is not right/.test(await alertText(a)), "changing the password needs the current one");
    await form.getByLabel("Current password").fill(PASS); await form.getByRole("button", { name: "Change password" }).click(); await a.getByText("Your password is changed.", { exact: false }).waitFor({ timeout: 15000 }); await shot(a, "03-account");
    await B.p.goto(base + "/account"); ok(/\/signin/.test(B.p.url()), "...and the other browser is signed out");
    await a.goto(base + "/account"); ok(/\/account/.test(a.url()), "...while this one stays signed in");

    // ================================================================ guessing is limited
    const G = await fresh(); let last = "";
    for (let i = 0; i < 6; i++) last = (await post(G.c, "/api/auth/signup", { mode: "signin", role: "customer", phone, password: `guess-number-${i}` })).code ?? "";
    ok(last === "too_many_attempts", "after five wrong passwords the number is locked for a while");
    ok((await post(G.c, "/api/auth/signup", { mode: "signin", role: "customer", phone, password: NEXT })).code === "too_many_attempts", "...even for the right password");

    // ================================================================ the demo accounts need the access code
    const J = await fresh(); const j = J.p;
    ok((await post(J.c, "/api/auth/demo", { userId: "u_priya" })).code === "demo_code" && (await post(J.c, "/api/auth/skip", { role: "vendor" })).code === "demo_code", "without the access code no demo account opens");
    await j.goto(base + "/signin?all=1", { waitUntil: "networkidle" });
    ok((await j.getByRole("button", { name: /Priya/ }).count()) === 0 && (await j.getByLabel("Access code").isVisible()), "the sign-in page asks for the access code and lists no accounts");
    await shot(j, "04-access-code");
    await j.getByLabel("Access code").fill("not-the-code"); await j.getByRole("button", { name: "Open demo account" }).click(); ok(/That code is not right/.test(await alertText(j)), "a wrong code is refused");
    await j.getByLabel("Access code").fill(CODE); await j.getByRole("button", { name: "Open demo account" }).click();
    await j.getByRole("button", { name: /Priya/ }).waitFor({ timeout: 15000 }); ok(true, "the right code shows the demo accounts"); await shot(j, "05-demo-open");
    await j.getByRole("button", { name: /Priya/ }).click(); await j.waitForURL(/\/c(\/|$|\?)/, { timeout: 20000 }); ok(true, "one click then signs in as the demo customer");
    ok((await post(J.c, "/api/demo", { action: "clock", minutes: 60 })).status === 403, "a demo customer cannot move the demo clock");
    await j.getByRole("button", { name: /Account/ }).click(); ok((await j.getByText("Demo tools", { exact: false }).count()) === 0, "...and is not offered the demo tools");
    await j.keyboard.press("Escape");
    await open(j, "vendor", "signin"); ok(await j.getByRole("button", { name: /Skip, use demo vendor/ }).isVisible(), "once the code is given, each side offers its demo account");

    // ================================================================ the admin
    const M = await fresh(); const m = M.p;
    ok((await post(M.c, "/api/auth/demo", { userId: "u_admin" })).code === "admin_passcode", "the admin needs the admin passcode, not the access code");
    await m.goto(base + "/signin?all=1", { waitUntil: "networkidle" }); await m.getByRole("button", { name: "Admin sign-in" }).click();
    await m.getByLabel("Admin passcode").fill(ADMIN); await m.getByRole("button", { name: "Sign in as admin" }).click(); await m.waitForURL(/\/admin$/, { timeout: 20000 }); ok(true, "the passcode opens the admin");
    ok((await post(M.c, "/api/demo", { action: "clock", minutes: 0 })).ok, "the admin keeps the clock controls");

    // ================================================================ phone width
    const S = await fresh(360, 780);
    for (const u of ["/signin", "/signin?role=ngo&mode=register"]) { await S.p.goto(base + u, { waitUntil: "networkidle" }); await shot(S.p, `06-phone${u.replace(/\W+/g, "-")}`); ok(((await S.p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")) as number) <= 1, `no sideways scrolling on a phone: ${u}`); }
    console.log("\nALL PASSED. Screenshots:", SHOTS);
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
})().catch((e) => { console.error(e); process.exit(1); });
