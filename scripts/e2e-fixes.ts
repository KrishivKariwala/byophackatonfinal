/**
 * End-to-end check, in real Chrome against a production build, of:
 *   - the admin passcode (set here, as on the live site): no passcode and a wrong one are refused, the right one opens the admin;
 *   - the approval guard: an application with failed checks has no one-click Approve; approving it needs a written reason;
 *   - uploads: the admin can open a registration document, strangers cannot, and a document that is gone is said so and blocks one-click approval;
 *   - the area: never assumed, filled from the address, and asked for when missing;
 *   - exact spots: an owner sets one for an outlet and customers' directions go there; invented demo addresses offer no directions;
 *   - My account: change name and number, close the account; shared demo accounts cannot be changed;
 *   - privacy and terms pages, and no sideways scrolling on a phone;
 *   - the admin's registration report: "Preview report" opens a formatted document with every answer, the checks and the documents; it saves as a PDF; the admin decides under it.
 * Usage: npm run build && npx tsx scripts/e2e-fixes.ts        Screenshots go to $SHOTS (default /tmp/sap-fixes-shots).
 */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-fixes-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const PASSCODE = "local-test-passcode"; // a test value for the server this script starts
const FILES = path.join(os.tmpdir(), `sap-fixes-uploads-${process.pid}`);

// a stand-in for the address search (Nominatim's answer format)
const geo = http.createServer((_req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify([{ display_name: "2984, 12th Main Road, Indiranagar, Bengaluru, India", lat: "12.971100", lon: "77.641200" }]));
});

(async () => {
  await new Promise<void>((r) => geo.listen(3396, "127.0.0.1", r));
  const srv = await startServer(3497, "e2e-fixes", { KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1", WEATHER_DISABLE: "1", GEOCODE_URL: "http://127.0.0.1:3396/search", ADMIN_PASSCODE: PASSCODE, UPLOAD_DIR: FILES });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", headless: true });
  const base = srv.base;
  const ctx = (w = 1200, h = 900) => browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN" });
  const post = async (c: Awaited<ReturnType<typeof ctx>>, url: string, data: unknown) => (await (await c.request.post(base + url, { data })).json()) as { ok: boolean; code?: string; data?: { home?: string } };
  const signIn = async (id: string, w?: number, h?: number) => { const c = await ctx(w, h); const r = await post(c, "/api/auth/demo", { userId: id }); if (!r.ok) throw new Error(`sign-in ${id}: ${r.code}`); return c; };
  const shot = (p: Page, n: string) => p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  const alertText = async (p: Page) => { const a = p.locator("[role=alert]:not(#__next-route-announcer__)").filter({ hasText: /\S/ }).first(); await a.waitFor({ timeout: 10000 }); return a.innerText(); };
  try {
    // ---------------- the admin passcode
    const anon = await ctx();
    ok((await post(anon, "/api/auth/demo", { userId: "u_admin" })).code === "admin_passcode", "the admin demo account asks for a passcode");
    ok((await post(anon, "/api/auth/demo", { userId: "u_admin", passcode: "not-the-passcode" })).code === "admin_passcode_wrong", "a wrong passcode is refused");
    const ap = await anon.newPage();
    await ap.goto(base + "/admin"); ok(/\/signin/.test(ap.url()), "...and the admin pages stay closed");
    await ap.goto(base + "/signin?all=1", { waitUntil: "networkidle" });
    await ap.getByRole("button", { name: "Admin sign-in" }).click();
    await ap.getByLabel("Admin passcode").fill("wrong-again-here"); await ap.getByRole("button", { name: "Sign in as admin" }).click();
    ok(/Wrong admin passcode/.test(await alertText(ap)), "the sign-in page asks for the passcode and says when it is wrong");
    await shot(ap, "01-admin-passcode");
    await ap.getByLabel("Admin passcode").fill(PASSCODE); await ap.getByRole("button", { name: "Sign in as admin" }).click();
    await ap.waitForURL(/\/admin$/, { timeout: 20000 }); ok(true, "the right passcode opens the admin");
    const session = (await anon.cookies()).find((c) => c.name === "sap_session")!;
    const thief = await ctx(); await thief.addCookies([session]); const tp = await thief.newPage();
    await tp.goto(base + "/admin/approvals"); ok(/\/signin/.test(tp.url()), "an admin session without the passcode proof is not accepted");

    // ---------------- the approval guard
    await ap.goto(base + "/admin/approvals", { waitUntil: "networkidle" });
    const bad = ap.locator("li.card").filter({ hasText: "Dough Theory" });
    ok((await bad.getByRole("button", { name: "Approve", exact: true }).count()) === 0 && (await bad.getByRole("link", { name: /Review and chat/ }).count()) === 1, "an application with a failed check has no one-click Approve, only review");
    await shot(ap, "02-approvals");
    await bad.getByRole("link", { name: /Review and chat/ }).click(); await ap.waitForURL(/\/admin\/approvals\/vendor\//);
    const anyway = ap.getByRole("button", { name: "Approve anyway" });
    ok(await anyway.isDisabled(), "...and on the review page 'Approve anyway' waits for a written reason");
    await ap.getByLabel(/Message to the applicant/).fill("Licence checked in person.");
    ap.on("dialog", (d) => d.accept());
    await shot(ap, "03-approve-anyway");
    await anyway.click(); await ap.getByText(/Verified and approved/i).first().waitFor({ timeout: 15000 }); ok(true, "with a reason the admin can approve anyway");

    // ---------------- uploaded registration documents
    const vc = await ctx(); ok((await post(vc, "/api/auth/register", { name: "Sara Khan", phone: "+91 94333 44455", password: "Test-pass-2026", role: "vendor" })).ok, "a new restaurant registers");
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
    const up = (await (await vc.request.post(base + "/api/uploads", { multipart: { file: { name: "licence.pdf", mimeType: "application/pdf", buffer: pdf } } })).json()) as { ok: boolean; data: { url: string } };
    ok(up.ok, "it uploads its licence");
    const sent = await post(vc, "/api/vendor/onboarding", { businessName: "Paper Trail Bakery", contactName: "Sara", phone: "+91 94333 44455", email: "", address: "12 Church Street, Indiranagar", neighbourhood: "Indiranagar", lat: 12.9719, lng: 77.6412, fssaiNumber: "12345678901234", operatingHours: "08:00-21:00", payoutUpi: "sara@okbank", documents: [up.data.url], payAtPickup: true, details: { businessType: "bakery", yearsOperating: 6, outletCount: 1, staffCount: 4, dailyCustomers: 50, monthlySales: "5to20", fssaiType: "state", fssaiExpiry: "2028-04-13", surplusKind: "bread", surplusPerDay: 10, declaration: true } });
    ok(sent.ok, `it sends its application (${sent.code ?? "ok"})`);
    const got = await anon.request.get(base + up.data.url);
    ok(got.status() === 200 && Buffer.compare(await got.body(), pdf) === 0, "the admin opens exactly the file that was uploaded");
    ok((await (await ctx()).request.get(base + up.data.url)).status() === 404, "a stranger cannot open it");
    fs.rmSync(FILES, { recursive: true, force: true });
    await ap.goto(base + "/admin/approvals", { waitUntil: "networkidle" });
    const lost = ap.locator("li.card").filter({ hasText: "Paper Trail Bakery" });
    ok((await lost.getByTestId("doc-missing").count()) === 1 && (await lost.getByRole("button", { name: "Approve", exact: true }).count()) === 0, "a document that is gone is said so, and there is no one-click Approve");
    await shot(ap, "08-missing-document");

    // ---------------- the area is never assumed
    const nc = await ctx(); const reg = await post(nc, "/api/auth/register", { name: "Joy Mathew", phone: "+91 94000 11122", password: "Test-pass-2026", role: "ngo" }); ok(reg.ok, "a new charity registers");
    const np = await nc.newPage(); await np.goto(base + "/n/onboarding", { waitUntil: "networkidle" });
    const area = np.getByLabel(/^Area/);
    ok((await area.inputValue()) === "", "the area starts empty");
    await np.getByLabel(/Collection address/).fill("5 Lake Road, Jayanagar"); ok((await area.inputValue()) === "Jayanagar", "an address that names an area fills it in");
    await np.getByLabel(/Collection address/).fill("5 Lake Road"); ok((await area.inputValue()) === "", "...and it empties again when the address no longer names it");
    await np.getByRole("button", { name: /Send for verification/ }).click();
    ok(/Choose your area/.test(await alertText(np)), "sending without an area asks for it");
    await shot(np, "04-area");

    // ---------------- exact spots
    const oc = await signIn("u_paris"); const op = await oc.newPage(); await op.goto(base + "/v/team", { waitUntil: "networkidle" });
    const row = op.getByTestId("team-outlet").filter({ hasText: "Paris Panini · Indiranagar" });
    ok(/2984, 12th Main Road/.test(await row.innerText()) && /Exact spot not set/.test(await row.innerText()), "Paris Panini Indiranagar shows its corrected address, with no exact spot yet");
    await row.getByRole("button", { name: "Set exact location" }).click();
    await row.getByTestId("loc-find").click(); await row.getByTestId("loc-hit").first().click(); await row.getByTestId("loc-confirmed").waitFor();
    await shot(op, "05-set-spot");
    await row.getByRole("button", { name: "Save location" }).click(); await row.getByText("Exact spot set", { exact: true }).waitFor({ timeout: 15000 }); ok(true, "the owner sets an exact spot for an outlet");
    const cc = await signIn("u_priya"); const cp = await cc.newPage(); await cp.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "networkidle" });
    const href = (await cp.locator('a[href*="google.com/maps"]').first().getAttribute("href"))!;
    ok(new URL(href).searchParams.get("destination") === "12.9711,77.6412", "the customer's directions go to that exact spot");
    await cp.goto(base + "/c/restaurant/o_1", { waitUntil: "networkidle" });
    ok((await cp.getByTestId("no-directions").count()) === 1 && (await cp.locator('a[href*="google.com/maps"]').count()) === 0, "an invented demo address offers no directions instead of a random place");
    await op.getByRole("button", { name: "Add outlet" }).waitFor();
    ok((await op.getByLabel(/Latitude|Longitude/).count()) === 0 && (await op.getByTestId("location-picker").count()) >= 1, "adding an outlet uses the map, not typed latitude and longitude");

    // ---------------- my account
    await cp.goto(base + "/account", { waitUntil: "networkidle" }); ok(await cp.getByTestId("account-fixed").isVisible(), "a shared demo account cannot be changed");
    const mc = await ctx(); ok((await post(mc, "/api/auth/signup", { name: "Nina Rao", phone: "+91 94111 22233", password: "Test-pass-2026", role: "customer", mode: "register" })).ok, "a new customer signs up");
    const mp = await mc.newPage(); await mp.goto(base + "/c", { waitUntil: "networkidle" });
    await mp.getByRole("button", { name: /Account/ }).click(); await mp.getByRole("link", { name: "My account" }).click(); await mp.waitForURL(/\/account$/); ok(true, "My account is in the account menu");
    await mp.getByLabel("Your name").fill("Nina R"); await mp.getByRole("button", { name: "Save name" }).click(); await mp.getByText("Saved.").waitFor(); ok(true, "the name changes");
    const pf = mp.locator("form[aria-labelledby=acct-phone-h]");
    await pf.getByLabel("New mobile number").fill("+91 94111 99988");
    await pf.getByLabel("Current password").fill("not-my-password"); await pf.getByRole("button", { name: "Change number" }).click(); ok(/current password is not right/.test(await alertText(mp)), "a wrong password does not change the number");
    await pf.getByLabel("Current password").fill("Test-pass-2026"); await pf.getByRole("button", { name: "Change number" }).click(); await mp.getByText("Your sign-in number is changed.").waitFor(); ok(true, "the right password changes the number");
    await shot(mp, "06-account");
    ok(await mp.getByRole("button", { name: "Close my account" }).isDisabled(), "closing waits for the confirmation word");
    await mp.getByLabel(/Type DELETE/).fill("DELETE"); await mp.locator("form[aria-labelledby=acct-close-h]").getByLabel("Current password").fill("Test-pass-2026"); await mp.getByRole("button", { name: "Close my account" }).click(); await mp.waitForURL(/\/signin/, { timeout: 20000 }); ok(true, "closing the account signs out");
    ok((await post(await ctx(), "/api/auth/signup", { phone: "+91 94111 99988", password: "Test-pass-2026", role: "customer", mode: "signin" })).code === "wrong_credentials", "...and that number no longer has an account");

    // ---------------- the registration report
    const gc = await ctx(); ok((await post(gc, "/api/auth/register", { name: "Anita Rao", phone: "+91 94555 66677", password: "Test-pass-2026", role: "ngo" })).ok, "a charity registers for the report");
    const gup = (await (await gc.request.post(base + "/api/uploads", { multipart: { file: { name: "reg.pdf", mimeType: "application/pdf", buffer: pdf } } })).json()) as { data: { url: string } };
    const gsent = await post(gc, "/api/ngo/onboarding", { orgName: "Report Test Foundation", contactPerson: "Anita Rao", phone: "+91 94555 66677", email: "hello@example.org", address: "14, 1st Main Road, Jayanagar, Bengaluru", neighbourhood: "Jayanagar", lat: 12.9308, lng: 77.5838, serviceAreaKm: 6, capacityMeals: 90, handlingArrangements: "Insulated boxes and a van; served the same evening.", registrationNumber: "S/2019/0421", registrationDocs: [gup.data.url], details: { orgType: "trust", yearEstablished: 2019, beneficiaries: "Night shelter residents", peopleServedPerDay: 110, volunteers: 9, headName: "R. Iyer", headPhone: "+91 94555 66678", hasVehicle: true, hasColdStorage: false, declaration: true } });
    ok(gsent.ok, `it sends its application (${gsent.code ?? "ok"})`);
    await ap.goto(base + "/admin/approvals", { waitUntil: "networkidle" });
    await ap.locator("li.card").filter({ hasText: "Report Test Foundation" }).getByTestId("preview-report").click(); await ap.waitForURL(/\/report$/, { timeout: 20000 });
    const sheet = ap.getByTestId("report-sheet"); await sheet.waitFor(); const rep = await sheet.innerText();
    const wanted = ["Registration review report", "Report Test Foundation", "S/2019/0421", "Anita Rao", "R. Iyer", "Night shelter residents", "110", "Jayanagar", "Insulated boxes", "Document 1", "Answers sent", "Waiting for a decision", "Signature"];
    const absent = wanted.filter((w) => !rep.toLowerCase().includes(w.toLowerCase())); ok(absent.length === 0, `the report shows every part of the application (missing: ${absent.join(", ") || "none"})`);
    await shot(ap, "09-report");
    await ap.emulateMedia({ media: "print" });
    ok((await ap.locator("header:not(.rd-letterhead)").first().isHidden()) && (await ap.getByRole("button", { name: "Verify and approve" }).isHidden()), "on paper only the document shows: no app header, no buttons");
    await ap.pdf({ path: `${SHOTS}/report.pdf`, format: "A4", printBackground: true, preferCSSPageSize: true }); await ap.emulateMedia({ media: "screen" });
    ok(fs.statSync(`${SHOTS}/report.pdf`).size > 20_000, "it saves as a PDF");
    await ap.getByRole("button", { name: "Verify and approve" }).click(); await ap.getByText("Reviewed by").waitFor({ timeout: 15000 }); await ap.getByTestId("report-sheet").getByText("Approved", { exact: true }).first().waitFor({ timeout: 15000 }); ok(true, "the admin approves under the report, and the report records the decision");
    const rp = await (await signIn("u_priya")).newPage(); await rp.goto(ap.url()); ok(!(await rp.locator("[data-testid=report-sheet]").count()), "nobody but the admin can open a report");
    const sm = await ctx(360, 780); await sm.addCookies(await anon.cookies()); const smp = await sm.newPage(); await smp.goto(ap.url(), { waitUntil: "networkidle" });
    ok((await smp.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") as number) <= 1, "the report fits a phone");

    // ---------------- privacy and terms; phone widths
    const pc = await ctx(); const pp = await pc.newPage();
    for (const [url, title] of [["/privacy", "Privacy"], ["/terms", "Terms of use"]]) { const r = await pp.goto(base + url, { waitUntil: "networkidle" }); ok(r!.status() === 200 && (await pp.locator("h1").innerText()).toLowerCase() === title.toLowerCase(), `${url} opens without signing in`); }
    await pp.goto(base + "/signin?role=customer&mode=register", { waitUntil: "networkidle" }); ok((await pp.locator('.rs-card a[href="/privacy"]').count()) === 1 && (await pp.locator('.rs-card a[href="/terms"]').count()) === 1, "sign-up links to the terms and privacy pages");
    const wide = async (p: Page, url: string) => { await p.goto(base + url, { waitUntil: "networkidle" }); await shot(p, `07-phone${url.replace(/\W+/g, "-")}`); return p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") as Promise<number>; };
    const phoneOwner = await (await signIn("u_paris", 360, 780)).newPage(); const phoneNew = await ctx(360, 780); await post(phoneNew, "/api/auth/signup", { name: "Ravi K", phone: "+91 94222 33344", password: "Test-pass-2026", role: "customer", mode: "register" }); const phoneC = await phoneNew.newPage();
    for (const [p, url] of [[phoneOwner, "/v/team"], [phoneOwner, "/v/outlets"], [phoneC, "/account"], [phoneC, "/privacy"], [phoneC, "/terms"]] as const) ok((await wide(p, url)) <= 1, `no sideways scrolling on a phone: ${url}`);
    console.log("\nALL PASSED. Screenshots:", SHOTS);
  } finally { await browser.close().catch(() => undefined); await srv.stop(); geo.close(); fs.rmSync(FILES, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
