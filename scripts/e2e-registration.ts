/**
 * End-to-end check of the registration workflow, in real Chrome:
 *   - the sign-in page has two tabs, Sign in and Register; an unknown vendor/NGO number is told to register; the demo Skip account stays;
 *   - a vendor registers (phone + code), answers the verification questions (licence number, expiry, certificate, ...), and waits for the admin;
 *   - the admin sees it in Approvals, opens the review page, asks for more details; the vendor sees it, answers in the chat, changes an answer and sends again;
 *   - the admin verifies; the vendor can use the app; the same for an NGO (shorter run);
 *   - quick list: a vendor adds an item WITH a photo; a customer sees the photo; the kitchen has a "List another item" button that returns to the kitchen.
 * Usage: npm run build && npx tsx scripts/e2e-registration.ts        (BASE=http://localhost:3100 to use a running dev server instead)
 * Screenshots go to $SHOTS (default /tmp/sap-registration-shots).
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";
import http from "node:http";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-registration-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const RUN = String(Math.floor(Math.random() * 9000) + 1000); // (a running dev server keeps its database between runs)
const PASS = "Test-pass-2026";
const future = new Date(Date.now() + 500 * 86_400_000).toISOString().slice(0, 10);

// a stand-in for the address search (Nominatim's answer format): one known street, nothing for anything else
const geo = http.createServer((req, res) => {
  const q = new URL(req.url!, "http://x").searchParams.get("q") ?? "";
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(/church street/i.test(q) ? [{ display_name: "12, Church Street, Ashok Nagar, Bengaluru, Karnataka, India", lat: "12.975300", lon: "77.606800" }, { display_name: "Church Street, Shivajinagar, Bengaluru, India", lat: "12.9790", lon: "77.6030" }] : []));
});

(async () => {
  await new Promise<void>((r) => geo.listen(3395, "127.0.0.1", r));
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3304, "e2e-registration", { VERCEL_ENV: "preview", GEOCODE_URL: "http://127.0.0.1:3395/search" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const ctx = (w = 1200, h = 900) => browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN" });
  const alertOf = (p: Page) => p.locator("[role=alert]:not(#__next-route-announcer__)").filter({ hasText: /\S/ }).first(); // (Next adds an empty route announcer with role=alert)
  const shot = (p: Page, n: string) => p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  try {
    // ---- the sign-in page: two tabs, the demo account stays
    const vc = await ctx(); const v = await vc.newPage(); v.on("dialog", (d) => d.accept());
    await v.goto(srv.base + "/signin?role=vendor", { waitUntil: "networkidle" });
    const tabs = v.getByRole("group", { name: /Sign in or register/ });
    ok(await tabs.getByRole("button", { name: "Sign in" }).isVisible() && await tabs.getByRole("button", { name: "Register" }).isVisible(), "the vendor page has two options: Sign in and Register");
    ok(await v.getByRole("button", { name: /Skip, use demo vendor/ }).isVisible(), "the demo Skip account is still there");
    await shot(v, "01-signin");
    // an unknown number on the Sign in tab is refused and offered Register instead; then a name and a password lead straight to the questions
    await v.getByLabel(/Mobile number/).fill(`+91 9${RUN} 77001`.replace(/\s/g, "").slice(0, 13)); await v.getByLabel("Password", { exact: true }).fill(PASS); await v.locator("form").getByRole("button", { name: "Sign in" }).click();
    await alertOf(v).waitFor({ timeout: 10000 });
    ok(/Wrong mobile number or password/i.test(await alertOf(v).innerText()), "an unknown vendor number on Sign in is refused");
    await shot(v, "02-no-account");
    await v.getByRole("button", { name: "Register instead" }).click();
    await v.getByLabel(/Your name/).fill("Rahul Menon"); await v.getByLabel("Password", { exact: true }).fill(PASS); await v.locator("form").getByRole("button", { name: "Create account" }).click();
    await v.waitForURL(/\/v\/onboarding$/, { timeout: 20000 }); ok(await v.getByLabel(/Kind of FSSAI licence/).isVisible(), "...Register instead, a name and a password lead straight to the registration questions");
    await v.context().clearCookies();

    // ---- register as a vendor
    await v.goto(srv.base + "/signin?role=vendor", { waitUntil: "networkidle" });
    await tabs.getByRole("button", { name: "Register" }).click();
    await v.getByLabel(/Your name/).fill("Sara Khan"); await v.getByLabel(/Mobile number/).fill(`+91 9${RUN} 77002`);
    await v.getByLabel("Password", { exact: true }).fill(PASS);
    await shot(v, "03-register-tab");
    await v.locator("form").getByRole("button", { name: "Create account" }).click();
    await v.waitForURL(/\/v\/onboarding$/, { timeout: 20000 }); ok(true, "registering lands on the vendor registration page");
    ok(await v.getByText("Business name").first().isVisible(), "the registration questions are shown");
    await shot(v, "04-vendor-form");
    // validation: an expired licence is refused
    const fill = async (p: Page, re: RegExp, val: string) => p.getByLabel(re).first().fill(val);
    await fill(v, /Business name/, "Hot Crust Bakery"); await fill(v, /Contact person/, "Sara Khan"); await fill(v, /Email/, "sara@example.com");
    await v.getByLabel(/Type of business/).selectOption("bakery"); await fill(v, /Years in business/, "6"); await fill(v, /Number of outlets/, "2"); await fill(v, /People who work there/, "14"); await fill(v, /Customers or orders a day/, "220"); await v.getByLabel(/Sales in a month/).selectOption("5to20");
    await fill(v, /Address/, "12 Church Street, Indiranagar"); await v.getByLabel(/Kind of FSSAI licence/).selectOption("state"); await fill(v, /FSSAI licence \/ registration/, "12345678901234"); await fill(v, /Licence valid until/, "2020-01-01");
    await fill(v, /Opening hours/, "08:00-21:00"); await fill(v, /Payout UPI/, "sara@okbank"); await fill(v, /What you usually have left over/, "bread and cakes at closing"); await fill(v, /Portions left per day/, "25");
    // where it is on the map: nothing is confirmed yet; an address nobody knows finds nothing; the real one finds places; picking one shows the map
    ok(await v.getByTestId("loc-unconfirmed").isVisible(), "the form says no map spot is confirmed yet (directions will use the typed address)");
    await fill(v, /Address/, "Nowhere Lane 99"); await v.getByTestId("loc-find").click(); await alertOf(v).waitFor({ timeout: 10000 });
    ok(/could not find that address/i.test(await alertOf(v).innerText()), "an address the search does not know says so and suggests what to add");
    await fill(v, /Address/, "12 Church Street, Indiranagar"); await v.getByTestId("loc-find").click();
    await v.getByTestId("loc-hit").first().waitFor({ timeout: 10000 }); ok(await v.getByTestId("loc-hit").count() === 2, "searching a real address lists the places it could be");
    await v.getByTestId("loc-hit").first().click(); await v.getByTestId("loc-confirmed").waitFor({ timeout: 5000 });
    ok(/Spot confirmed: 12, Church Street/.test(await v.getByTestId("loc-confirmed").innerText()) && await v.getByTestId("loc-confirmed").locator("iframe").isVisible(), "picking one confirms the spot and shows it on a map");
    await fill(v, /Address/, "12 Church Street, Indiranagar 560001"); ok(await v.getByTestId("loc-unconfirmed").isVisible() && /changed the address/i.test(await v.getByTestId("loc-unconfirmed").innerText()), "changing the address afterwards drops the confirmation (it must be found again)");
    await fill(v, /Address/, "12 Church Street, Indiranagar"); await v.getByTestId("loc-find").click(); await v.getByTestId("loc-hit").first().click();
    // the licence certificate
    await v.locator('input[type=file]').first().setInputFiles({ name: "licence.png", mimeType: "image/png", buffer: png });
    await v.getByRole("link", { name: /File 1/ }).waitFor({ timeout: 15000 }); ok(true, "the licence certificate uploads");
    await v.getByLabel(/I confirm that everything above is true/).check();
    await v.getByRole("button", { name: /Send for verification/ }).click();
    await alertOf(v).waitFor({ timeout: 10000 });
    const exp = await alertOf(v).innerText(); ok(/expired/i.test(exp), `an expired food licence is refused with a clear message (got: ${exp})`);
    await fill(v, /Licence valid until/, future);
    await v.getByRole("button", { name: /Send for verification/ }).click();
    await v.getByRole("status").filter({ hasText: /admin/i }).first().waitFor({ timeout: 15000 }); ok(true, "the application is sent and shows 'waiting for the admin'");
    await shot(v, "05-vendor-waiting");
    ok(await v.getByRole("list", { name: /Where your registration is/ }).isVisible(), "the four-step progress is shown");

    // ---- the admin sees it, asks for more details
    const ac = await ctx(); const ar = await ac.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_admin" } }); ok((await ar.json()).ok, "the admin signs in");
    const a = await ac.newPage(); a.on("dialog", (d) => d.accept());
    await a.goto(srv.base + "/admin/approvals", { waitUntil: "networkidle" });
    ok(await a.getByText("Hot Crust Bakery").first().isVisible(), "Approvals lists the new vendor registration");
    await shot(a, "06-admin-approvals");
    await a.getByRole("link", { name: /Review and chat/ }).first().click(); await a.waitForURL(/\/admin\/approvals\/vendor\//, { timeout: 15000 });
    const reviewUrl = a.url();
    const body = await a.locator("main").innerText();
    ok(/bakery/i.test(body) && /12345678901234/.test(body) && /bread and cakes/.test(body), "the review page shows the answers: type, licence number, surplus");
    const checks = a.getByTestId("app-checks"); await checks.waitFor({ timeout: 10000 });
    const ct = await checks.innerText();
    ok(/FSSAI number has 14 digits/.test(ct) && /Food licence valid until/.test(ct) && /1 document|document\(s\) attached/.test(ct) && /No other registration shares/.test(ct), "the admin's review page lists automatic checks: FSSAI, licence date, documents, duplicates");
    ok(/not verified by text message/i.test(ct), "...and says plainly that the phone number is not verified by text message");
    ok(await checks.locator('[data-check="place"][data-level="ok"]').count() === 1, "...and that the owner confirmed the spot on a map");
    const mapHref = decodeURIComponent((await a.getByTestId("admin-maps-link").getAttribute("href")) ?? "");
    ok(/query=12\.9753,77\.6068/.test(mapHref), `the admin's Google Maps link goes to the confirmed coordinates (${mapHref.slice(-40)})`);
    await shot(a, "07-admin-review");
    await a.getByLabel(/Message to the applicant/).fill("Please add your GSTIN and a clearer licence photo.");
    await a.getByRole("button", { name: /Ask for more details/ }).click();
    await a.getByText(/waiting for the applicant/i).waitFor({ timeout: 15000 }); ok(true, "the admin asks for more details; the page now waits for the applicant");

    // ---- the vendor sees the request, answers in the chat, changes an answer, sends again
    await v.goto(srv.base + "/v/onboarding", { waitUntil: "networkidle" });
    ok(await v.getByText(/Please add your GSTIN/).isVisible(), "the vendor sees the admin's question in the chat");
    ok(await v.getByRole("status").filter({ hasText: /more details/i }).first().isVisible(), "...and a clear 'more details needed' message");
    await shot(v, "08-vendor-needs-info");
    await v.getByLabel(/Website or social page/).fill("https://hotcrust.example");
    await v.getByLabel(/Write a message/).fill("Done, GSTIN added."); await v.getByRole("button", { name: "Send", exact: true }).click();
    await v.getByText("Done, GSTIN added.").waitFor({ timeout: 15000 }); ok(true, "the vendor replies in the chat");
    await v.waitForTimeout(1500); ok((await v.getByLabel(/Website or social page/).inputValue()) === "https://hotcrust.example", "what the vendor typed in the form is still there after the chat message (nothing is lost)");
    const edit = v.getByRole("button", { name: /Edit your answers|Show your answers/ }); if (await edit.count()) await edit.first().click();
    await v.waitForLoadState("networkidle"); await v.waitForTimeout(1500); // (the chat refreshes the page once after a message is sent)
    await fill(v, /GSTIN/, "29ABCDE1234F1Z5"); { const gv = await v.getByLabel(/GSTIN/).first().inputValue(); ok(gv === "29ABCDE1234F1Z5", `the GSTIN is typed into the form (value: ${gv}, matches: ${await v.getByLabel(/GSTIN/).count()})`); }
    await v.getByRole("button", { name: /Send for verification/ }).click();
    await v.getByText(/Your answers are with the admin/).waitFor({ timeout: 15000 }); // (the form folds away again, so the status line above it is the confirmation)
    await v.waitForFunction(() => !/asked for more details/i.test(document.body.innerText), null, { timeout: 15000 }).catch(() => undefined);
    ok(true, "the vendor changes an answer and sends it again");

    // ---- the admin verifies
    await a.goto(reviewUrl, { waitUntil: "networkidle" });
    ok(/29ABCDE1234F1Z5/.test(await a.locator("main").innerText()), "the admin sees the new GSTIN");
    await a.getByRole("button", { name: /Verify and approve/ }).click(); await a.getByText(/Verified and approved/i).first().waitFor({ timeout: 15000 }); ok(true, "the admin verifies the vendor");
    await v.goto(srv.base + "/v/onboarding", { waitUntil: "networkidle" });
    ok(await v.getByRole("link", { name: /Go to your dashboard/ }).isVisible(), "the vendor sees 'verified' and a button to the dashboard");
    await shot(v, "09-vendor-verified");
    await v.goto(srv.base + "/v", { waitUntil: "networkidle" });
    ok(!/\/v\/onboarding/.test(v.url()), "a verified vendor can open their dashboard");

    // ---- quick list with a photo (the new vendor), and the customer sees it
    await v.goto(srv.base + "/v/new", { waitUntil: "networkidle" });
    ok(await v.getByText(/Photo of the item/i).first().isVisible(), "the Quick list form has a photo option");
    await shot(v, "10-quick-list-photo");

    // ---- an NGO registers and is verified
    const nc = await ctx(); const n = await nc.newPage(); n.on("dialog", (d) => d.accept());
    await n.goto(srv.base + "/signin?role=ngo", { waitUntil: "networkidle" });
    await n.getByRole("group", { name: /Sign in or register/ }).getByRole("button", { name: "Register" }).click();
    await n.getByLabel(/Your name/).fill("Joy Mathew"); await n.getByLabel(/Mobile number/).fill(`+91 9${RUN} 77003`);
    await n.getByLabel("Password", { exact: true }).fill(PASS); await n.locator("form").getByRole("button", { name: "Create account" }).click();
    await n.waitForURL(/\/n\/onboarding$/, { timeout: 20000 }); ok(true, "an NGO registers and lands on its registration page");
    await shot(n, "11-ngo-form");
    await fill(n, /Organisation name/, "Hope Home"); await fill(n, /Contact person/, "Joy Mathew");
    await fill(n, /Collection address/, "5 Lake Road, Jayanagar"); await n.getByLabel(/Type of organisation/).selectOption("trust"); await fill(n, /Year started/, "2014");
    await fill(n, /Charity registration number/, "S/2014/123"); await fill(n, /Head of the organisation/, "Fr. Thomas"); await fill(n, /Their mobile number/, "98450 12345"); await fill(n, /PAN of the organisation/, "ABCDE1234F"); await fill(n, /People you serve a day/, "120"); await fill(n, /Who you serve/, "120 children at a shelter home"); await fill(n, /Volunteers or staff/, "12");
    await fill(n, /Collection capacity/, "60"); await fill(n, /Food handling/, "Insulated boxes, van pickup, served the same evening.");
    await n.locator('input[type=file]').first().setInputFiles({ name: "reg.png", mimeType: "image/png", buffer: png }); await n.getByRole("link", { name: /File 1/ }).waitFor({ timeout: 15000 });
    await n.getByLabel(/I confirm that everything above is true/).check(); await n.getByRole("button", { name: /Send for verification/ }).click();
    await n.getByRole("status").filter({ hasText: /admin/i }).first().waitFor({ timeout: 15000 }); ok(true, "the NGO sends its application");
    await a.goto(srv.base + "/admin/approvals", { waitUntil: "networkidle" });
    await a.getByText("Hope Home").first().waitFor({ timeout: 10000 });
    await a.getByRole("link", { name: /Review and chat/ }).first().click(); await a.waitForURL(/\/admin\/approvals\/ngo\//, { timeout: 15000 });
    const nct = await a.getByTestId("app-checks").innerText();
    ok(await a.getByTestId("app-checks").locator('[data-check="place"][data-level="warn"]').count() === 1 && /never confirmed on a map/.test(nct), "an NGO that did not confirm its spot gets a warning for the admin");
    const nHref = decodeURIComponent((await a.getByTestId("admin-maps-link").getAttribute("href")) ?? "");
    ok(/query=Hope Home, 5 Lake Road, Jayanagar, Bengaluru/.test(nHref.replace(/\+/g, " ")), `...and its Maps link searches the typed address, not a guessed point (${nHref.slice(-60)})`);
    ok(/PAN or an NGO Darpan ID was given/.test(nct) && /Registration number S\/2014\/123/.test(nct) && /No 80G certificate/.test(nct), "the NGO's review page lists its checks: registration number, PAN, no 80G");
    await shot(a, "10b-admin-ngo-review");
    await a.getByRole("button", { name: /Verify and approve/ }).click(); await a.getByText(/Verified and approved/i).first().waitFor({ timeout: 15000 });
    await n.goto(srv.base + "/n/onboarding", { waitUntil: "networkidle" });
    ok(await n.getByRole("link", { name: /Go to your dashboard/ }).isVisible(), "the NGO is verified and can go to its dashboard");

    // ---- Quick list: the restaurant owner lists another item from inside the kitchen, with a photo, and lands back in the kitchen; a customer sees the photo
    const oc = await ctx(); const orr = await oc.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } }); ok((await orr.json()).ok, "the restaurant owner signs in");
    const k = await oc.newPage(); k.on("dialog", (d) => d.accept());
    await k.goto(srv.base + "/v/kitchen?outlet=o_paris_1&door=1", { waitUntil: "domcontentloaded" });
    await k.waitForSelector(".k-skip", { timeout: 30000 }); await k.click(".k-skip"); // (through the door)
    const more = k.getByRole("link", { name: /List another item/ }); await more.waitFor({ timeout: 30000 });
    ok(await more.isVisible(), "the Paris Panini kitchen has a 'List another item' button");
    await shot(k, "12-kitchen-list-more");
    await more.click(); await k.waitForURL(/\/v\/new\?outlet=o_paris_1/, { timeout: 20000 });
    ok(await k.getByRole("link", { name: /Back to the kitchen/ }).isVisible(), "Quick list opens with a 'Back to the kitchen' link");
    const title = "Photo panini " + RUN;
    await k.getByLabel(/Food title/).fill(title);
    await k.locator('input[type=file]').first().setInputFiles({ name: "panini.png", mimeType: "image/png", buffer: png });
    await k.getByRole("img", { name: /Photo of the item you added/ }).waitFor({ timeout: 15000 }); ok(true, "the photo uploads and shows a preview");
    await k.getByLabel(/Original price/).fill("300"); await k.getByLabel(/Rescue price/).fill("150");
    await k.getByRole("radio", { name: /Vegetarian/ }).check({ force: true });
    await k.getByRole("checkbox", { name: /Food-safety declaration|confirm this food/ }).check();
    await shot(k, "13-quick-list-filled");
    await k.getByRole("button", { name: /Publish now/ }).click();
    await k.waitForURL(/\/v\/kitchen\?outlet=o_paris_1/, { timeout: 20000 }); ok(true, "after publishing the owner is back in the kitchen, not on the dashboard");
    const cc = await ctx(); const crr = await cc.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } }); ok((await crr.json()).ok, "a customer signs in");
    const cp = await cc.newPage(); await cp.goto(srv.base + "/c?view=dishes", { waitUntil: "networkidle" }); // (the Dishes view lists every dish; the plain Explore shows the five restaurants)
    const card = cp.locator("article, li, a").filter({ hasText: title }).first(); await card.waitFor({ timeout: 15000 });
    const src = await card.locator("img").first().getAttribute("src"); ok(!!src && /uploads/.test(decodeURIComponent(src)), `the customer sees the item with the vendor's photo (${src?.slice(0, 60)})`);
    const img = await cc.request.get(srv.base + decodeURIComponent(src!.replace(/^.*?url=/, "").replace(/&.*$/, "")) );
    ok(img.status() === 200, "...and the photo file itself loads for the customer");
    await shot(cp, "14-customer-sees-photo");

    // ---- a stranger cannot read someone's application chat
    const other = await ctx(); const cr = await other.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } }); ok((await cr.json()).ok, "a customer signs in");
    const id = reviewUrl.split("/").pop()!;
    const peek = await other.request.get(srv.base + `/api/applications/vendor/${id}/messages`);
    ok(peek.status() === 404 || peek.status() === 403 || peek.status() === 405, `a customer cannot read the application chat (HTTP ${peek.status()})`);

    console.log("\nAll registration checks passed. Screenshots:", SHOTS);
  } finally {
    geo.close(); await browser.close(); await srv.stop(); }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
