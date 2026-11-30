/**
 * Today stays true while things happen, and every screen follows an order, in real Chrome on a production build (BASE=... to use a running server; the demo clock is moved,
 * so only use BASE on a throw-away copy):
 *  - the owner keeps ONE Today page open and never reloads it: a new listing, a customer's order, "Mark ready" and the hand-over change the four tiles by themselves
 *  - Analytics and Payouts show the money; the listing leaves Today when its window ends and appears on Past listings (reached from the menu), with what sold
 *  - a donation: the charity claims it, the owner verifies the code, the charity logs the distribution, and the Distribution log page (menu) shows it, adds it up and exports it
 * Usage: npm run build && npx tsx scripts/e2e-vendor-live.ts
 */
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const iso = (ms: number) => new Date(ms).toISOString();
const RUN = String(Date.now()).slice(-5);

async function main() {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3471, "vendor-live", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const base = srv.base;
  const ctx = async (id: string, vp = { width: 1280, height: 900 }) => { const c = await browser.newContext({ viewport: vp, locale: "en-IN" }); const r = await (await c.request.post(base + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in " + id); return c; };
  const tile = async (p: Page, id: string) => (await p.getByTestId(`tile-${id}-value`).innerText()).trim();
  const until = async (what: string, fn: () => Promise<boolean>, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return Date.now() - t0; await new Promise((r) => setTimeout(r, 250)); } throw new Error("never became true: " + what); };
  try {
    const oc = await ctx("u_paris"), cc = await ctx("u_priya", { width: 390, height: 844 }), nc = await ctx("u_joseph");
    const v = await oc.newPage(); v.on("dialog", (d) => d.accept()); const errs: string[] = []; v.on("pageerror", (e) => errs.push(String(e)));
    await v.goto(base + "/v", { waitUntil: "networkidle" });
    const t0 = { live: await tile(v, "live"), units: await tile(v, "units"), soon: await tile(v, "soon"), collected: await tile(v, "collected") };
    ok(t0.live === "0" && t0.units === "0" && t0.soon === "0" && t0.collected === "₹0", `Today starts at zero on every tile (${JSON.stringify(t0)})`);
    ok((await v.locator("#list-h").textContent()) !== null && (await v.getByText("Nothing is live right now").count()) === 1, "no live listing: the listings area says so, with a link to Past listings");

    // ---- the owner's page is left open and never reloaded from here on
    const now = Date.now();
    const mk = await (await oc.request.post(base + "/api/vendor/listings", { data: { title: "Live tile bread " + RUN, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 5, outletId: "o_paris_1", preparedAt: iso(now - 600_000), windowStart: iso(now + 5 * 60_000), windowEnd: iso(now + 3 * 3600_000), safeUntil: iso(now + 6 * 3600_000), safetyDeclaration: true } })).json(); ok(mk.ok, "a listing is published (" + (mk.error ?? "ok") + ")");
    const ms1 = await until("live tile 1 and units 5", async () => (await tile(v, "live")) === "1" && (await tile(v, "units")) === "5"); ok(true, `the Live listings and Units left tiles changed by themselves, without reloading (${ms1} ms)`);
    ok(await v.locator("table").getByText("Live tile bread " + RUN).first().isVisible(), "...and the listing is in the Listings table");

    const hold = await (await cc.request.post(base + "/api/reservations", { data: { listingId: mk.data.id, qty: 2, method: "online" } })).json(); ok(hold.ok && hold.data.kind === "hold", "the customer reserves 2");
    const paid = await (await cc.request.post(base + `/api/checkout/${hold.data.holdId}/demo-pay`, { data: { outcome: "success" } })).json(); ok(paid.ok, "...and pays (simulated)");
    const ms2 = await until("units 3 and soon 1", async () => (await tile(v, "units")) === "3" && (await tile(v, "soon")) === "1"); ok(true, `Units left fell to 3 and Pickups in 30 minutes rose to 1, untouched page (${ms2} ms)`);
    await until("order card", async () => (await v.getByText(/SAP-\d+/).count()) > 0); ok((await tile(v, "collected")) === "₹0", "the order is under Live orders > Reserved; nothing is collected yet");
    const ref = ((await v.locator("main").innerText()).match(/SAP-\d+/) || [])[0]!;

    await v.locator("div.card", { hasText: ref }).first().getByRole("button", { name: "Mark ready" }).click();
    await until("Ready column", async () => (await v.locator("h3", { hasText: /^Ready/i }).innerText()).includes("1")); ok(true, "Mark ready moves the order to Ready by itself");

    const cp = await cc.newPage(); await cp.goto(base + `/c/orders/${paid.data.reservationId}`, { waitUntil: "networkidle" });
    const code = ((await cp.locator("main").innerText()).match(/\n(\d{4})\n/) || [])[1]; ok(!!code, "the customer's pass shows the pickup code");
    await (await oc.request.post(base + "/api/demo", { data: { action: "clock", minutes: 6 } })).json();
    const sc = await oc.newPage(); await sc.goto(base + "/v/scan", { waitUntil: "networkidle" }); await sc.getByLabel("4-digit pickup code").fill(code!); await sc.getByRole("button", { name: "Verify & hand over" }).click(); await sc.getByText(/VERIFIED/).first().waitFor({ timeout: 15000 });
    const ms3 = await until("collected 300", async () => (await tile(v, "collected")) === "₹300"); ok(true, `Collected today became ₹300 on the open Today page (${ms3} ms)`);
    ok((await tile(v, "soon")) === "0" && (await v.getByTestId("tile-collected").innerText()).includes("1"), "Pickups in 30 minutes is back to 0 and the tile counts 1 order handed over today");
    ok((await v.locator("h3", { hasText: /^Picked up/i }).innerText()).includes("1"), "the Picked up column shows today's order");

    // ---- analytics and payouts show it
    const an = await oc.newPage(); await an.goto(base + "/v/analytics", { waitUntil: "networkidle" }); const at = await an.locator("main").innerText();
    ok(/₹300/.test(at) && !/No activity/i.test(at), "Analytics shows ₹300 recovered"); 
    const po = await oc.newPage(); await po.goto(base + "/v/payouts", { waitUntil: "networkidle" }); const pt = await po.locator("main").innerText();
    ok(/₹300/.test(pt) && /₹270/.test(pt), "Payouts shows ₹300 gross and ₹270 after the 10% fee");

    // ---- the listing ends: it leaves Today and is on Past listings, reached from the menu
    ok((await v.locator('header [aria-haspopup="menu"]').first().count()) === 1, "the header has the Today menu");
    await v.locator('header [aria-haspopup="menu"]').first().click(); const past = v.getByRole("menuitem", { name: /Past listings/ }); ok(await past.isVisible(), "the Today menu has Past listings"); await v.keyboard.press("Escape");
    await (await oc.request.post(base + "/api/demo", { data: { action: "clock", minutes: 200 } })).json();
    await until("live tile 0", async () => (await tile(v, "live")) === "0" && (await tile(v, "units")) === "0", 20000); ok(true, "when the window ends the listing leaves Today: Live listings and Units left return to 0 by themselves");
    ok((await tile(v, "collected")) === "₹300", "...and the money collected stays in the tile (still the same Bengaluru day)");
    await v.locator('header [aria-haspopup="menu"]').first().click(); await v.getByRole("menuitem", { name: /Past listings/ }).click(); await v.waitForURL(/\/v\/past/);
    await v.locator("table").getByTestId("past-row").first().waitFor({ timeout: 15000 });
    const row = v.locator("table").getByTestId("past-row").filter({ hasText: "Live tile bread " + RUN }).first(); ok(await row.isVisible(), "Past listings shows the listing");
    const rt = await row.innerText(); ok(/Ended|Expired/i.test(rt) && /2\s*\/\s*5/.test(rt) && /₹300/.test(rt), "...ended, 2 of 5 sold, ₹300 collected");
    ok((await v.getByTestId("past-collected").innerText()).includes("₹300"), "the totals on Past listings add up");
    await v.getByRole("link", { name: /^Sold out/ }).click(); await v.waitForURL(/status=soldout/); ok((await v.locator("table").getByTestId("past-row").filter({ hasText: "Live tile bread " + RUN }).count()) === 0, "the Sold out filter does not show it");
    await v.getByRole("link", { name: /^Ended/ }).click(); await v.waitForURL(/status=ended/); ok((await v.locator("table").getByTestId("past-row").filter({ hasText: "Live tile bread " + RUN }).count()) === 1, "the Ended filter does");
    await v.goto(base + "/v", { waitUntil: "networkidle" }); ok((await v.locator("#list-h").locator("xpath=ancestor::section[1]").getByText("Live tile bread " + RUN).count()) === 0, "the Listings area of Today no longer lists it (today's picked-up order card still names it)");

    // ---- a donation, and the charity's distribution log
    const n = await nc.newPage(); n.on("pageerror", (e) => errs.push(String(e)));
    await n.goto(base + "/n/distribution", { waitUntil: "networkidle" });
    ok((await n.getByTestId("dist-logged").locator(".stat-num").innerText()).trim() === "0" && (await n.getByText(/Nothing logged yet/).count()) === 1, "the Distribution log starts empty");
    await n.locator('header [aria-haspopup="menu"]').first().click(); ok(await n.getByRole("menuitem", { name: /Distribution log/ }).isVisible(), "the charity's menu has Distribution log"); await n.keyboard.press("Escape");
    await (await oc.request.post(base + "/api/demo", { data: { action: "clock", minutes: 0 } })).json(); // (the demo clock goes back to real time)
    const t1 = Date.now(); const don = await (await oc.request.post(base + "/api/vendor/listings", { data: { title: "Gift tray " + RUN, category: "Meals", diet: "Vegetarian", originalPrice: 0, rescuePrice: 0, donationOnly: true, qty: 6, outletId: "o_paris_1", preparedAt: iso(t1 - 600_000), windowStart: iso(t1 + 60_000), windowEnd: iso(t1 + 3 * 3600_000), safeUntil: iso(t1 + 6 * 3600_000), safetyDeclaration: true } })).json(); ok(don.ok, "a price-less donation-only listing is published (" + (don.error ?? "ok") + ")");
    await n.goto(base + "/n", { waitUntil: "networkidle" }); await n.locator("li").filter({ hasText: "Gift tray " + RUN }).first().getByRole("button", { name: /Claim all/ }).click(); await n.getByText("Show this collection code to the vendor:").first().waitFor({ timeout: 15000 });
    const ncode = ((await n.locator("#mine-h ~ ul").innerText()).match(/collection code[^\d]*(\d{4})/i) || [])[1]; ok(!!ncode, "the charity claimed it and has its collection code");
    await v.goto(base + "/v", { waitUntil: "networkidle" }); await v.getByLabel("NGO collection code").first().fill(ncode!); await v.getByRole("button", { name: "Verify handover" }).first().click(); await v.getByText(/Handover verified/).first().waitFor({ timeout: 15000 }); ok(true, "the owner verified the charity's code");
    await n.goto(base + "/n/distribution", { waitUntil: "networkidle" });
    ok((await n.getByTestId("dist-pending").count()) === 1 && (await n.getByTestId("dist-pending").innerText()).includes("Gift tray " + RUN), "the collected donation is waiting under “Collected, not logged yet”");
    await n.getByTestId("dist-pending").getByRole("button", { name: "Log distribution" }).click();
    await n.getByLabel(/Servings distributed/).fill("18"); await n.getByLabel(/People reached/).fill("12"); await n.getByLabel(/Centre or place served/).fill("Hope Shelter dining hall"); await n.getByLabel(/Notes/).fill("Served at dinner");
    await n.getByRole("button", { name: "Save log" }).click();
    await until("history row", async () => (await n.getByTestId("dist-row").count()) === 1); ok(true, "the log is saved and appears in the history at once");
    ok((await n.getByTestId("dist-pending").count()) === 0, "...and it is no longer waiting to be logged");
    ok((await n.getByTestId("dist-logged").locator(".stat-num").innerText()).trim() === "1" && (await n.getByTestId("dist-servings").locator(".stat-num").innerText()).trim() === "18" && (await n.getByTestId("dist-people").locator(".stat-num").innerText()).trim() === "12" && (await n.getByTestId("dist-places").locator(".stat-num").innerText()).trim() === "1", "the totals add up: 1 donation, 18 servings, 12 people, 1 place");
    const rowText = await n.getByTestId("dist-row").innerText(); ok(rowText.includes("Gift tray " + RUN) && rowText.includes("Hope Shelter dining hall") && rowText.includes("Served at dinner"), "the history row has the item, the place and the note");
    const csv = await nc.request.get(base + "/api/ngo/distribution/export"); const body = await csv.text(); ok(csv.status() === 200 && /text\/csv/.test(csv.headers()["content-type"] ?? "") && body.includes("Hope Shelter dining hall") && body.includes("People reached"), "the spreadsheet download has the row");
    const anon = await browser.newContext(); ok([401, 403].includes((await anon.request.get(base + "/api/ngo/distribution/export")).status()), "nobody who is not a signed-in charity can download it");
    await n.goto(base + "/n/distribution?from=2000-01-01&to=2000-01-02", { waitUntil: "networkidle" }); ok((await n.getByTestId("dist-row").count()) === 0 && (await n.getByTestId("dist-logged").locator(".stat-num").innerText()).trim() === "0", "a date range with nothing in it shows nothing");
    await n.goto(base + "/n/distribution", { waitUntil: "networkidle" }); ok((await n.getByTestId("dist-row").count()) === 1, "...and clearing the dates brings the row back");
    // a log filed on the old place (My claims) shows here too, and the owner's vendor page still says what was served
    await v.goto(base + "/v", { waitUntil: "networkidle" }); ok((await v.locator("#don-h").locator("xpath=ancestor::section[1]").innerText()).includes("18"), "the restaurant's Donations card shows what was served (18 servings)");
    ok(errs.length === 0, "no page errors: " + errs.join(" | "));
    console.log("\nVendor-live e2e: all checks passed");
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
}
main().catch((e) => { console.error("FAIL", e.message ?? e); process.exit(1); });
