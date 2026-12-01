/**
 * End-to-end check, in real Chrome against a production build, of:
 *   - the kitchen cart's "NGO only (free)" tick: the ticked dish is listed free for verified charities and customers never see it; the others are sold as before;
 *   - pay at pickup: open to a brand-new customer (no completed pickups) wherever the outlet accepts it.
 * Usage: npm run build && npx tsx scripts/e2e-ngo-cart.ts        Screenshots go to $SHOTS (default /tmp/sap-ngo-cart-shots).
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-ngo-cart-shots"; fs.mkdirSync(SHOTS, { recursive: true });
type Row = { id: string; title: string; donationOnly?: boolean; rescuePrice: number; originalPrice: number; qtyAvailable: number; qtyTotal: number };

(async () => {
  const srv = await startServer(3498, "e2e-ngo-cart", { KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome", headless: true });
  const base = srv.base;
  // reduced motion opens the kitchen as the quick list, which has the same cart as the 3D room
  const ctx = (w = 1200, h = 900) => browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN", reducedMotion: "reduce" });
  const signIn = async (userId: string, w?: number, h?: number) => { const c = await ctx(w, h); const r = await (await c.request.post(base + "/api/auth/demo", { data: { userId } })).json(); if (!r.ok) throw new Error(`sign-in ${userId}: ${r.code}`); return c; };
  const shot = (p: Page, n: string) => p.screenshot({ path: `${SHOTS}/${n}.png` });
  const overflow = (p: Page) => p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") as Promise<number>;
  try {
    // ---------------- the cart
    const vc = await signIn("u_paris", 390, 844); const v = await vc.newPage();
    await v.goto(base + "/v/kitchen?outlet=o_paris_1&door=1", { waitUntil: "networkidle" });
    const rows = v.locator("ul > li").filter({ has: v.getByRole("button", { name: "More", exact: true }) });
    await rows.first().waitFor({ timeout: 30000 });
    const names = [await rows.nth(0).locator("p.k-display").innerText(), await rows.nth(1).locator("p.k-display").innerText()];
    const [saleName, ngoName] = names;
    for (const i of [0, 1]) await rows.nth(i).locator("button").nth(1).click(); // the "+" on each row: 4 portions
    await v.getByRole("button", { name: "View cart" }).click();
    const cart = v.getByRole("dialog", { name: "Your cart" }); await cart.waitFor();
    ok((await cart.getByRole("checkbox").count()) === 2 && (await cart.getByRole("checkbox", { checked: true }).count()) === 0, "every dish in the cart has an 'NGO only' tick, off to begin with");
    const before = await cart.locator("footer").innerText();
    ok(/8 portions/.test(before), `both dishes are for sale at first (${before.split("\n")[0]})`);
    await cart.getByRole("checkbox", { name: `NGO only (free): ${ngoName}` }).check();
    const after = await cart.innerText();
    ok(/Free for verified NGOs/.test(after) && /4 portions · up to ₹/.test(after) && /4 portions free, for NGOs only/.test(after), "ticking it makes that dish free and takes it out of the money total");
    await cart.locator("li").nth(1).getByRole("button", { name: "More", exact: true }).click();
    ok(/5 portions free, for NGOs only/.test(await cart.innerText()) && (await cart.getByRole("checkbox", { checked: true }).count()) === 1, "changing the quantity keeps the tick");
    await cart.getByRole("button", { name: "Close" }).click();
    await v.getByRole("button", { name: "View cart" }).click(); await cart.waitFor();
    ok(await cart.getByRole("checkbox", { name: `NGO only (free): ${ngoName}` }).isChecked(), "the tick survives closing and reopening the cart");
    ok((await overflow(v)) <= 1, "the cart fits a phone");
    await shot(v, "01-cart-phone");
    await cart.getByRole("button", { name: /Publish 2 dishes/ }).click();
    await v.getByText("Listed for NGOs only: 1.", { exact: false }).waitFor({ timeout: 20000 });
    ok(await v.getByText("Now visible to customers and charities: 1.", { exact: false }).isVisible(), "the done screen counts the dish on sale and the NGO dish separately");
    await shot(v, "02-done-phone");

    const db = JSON.parse(fs.readFileSync(srv.db, "utf8")) as { listings: Row[]; donationBatches: { listingId: string; qty?: number; status: string }[] };
    const mine = (t: string) => db.listings.filter((l) => l.title === t).at(-1)!;
    const sale = mine(saleName), ngo = mine(ngoName);
    ok(!sale.donationOnly && sale.rescuePrice > 0 && sale.qtyAvailable === 4, `${saleName}: on sale at ₹${sale.rescuePrice}, 4 left`);
    ok(ngo.donationOnly === true && ngo.rescuePrice === 0 && ngo.qtyAvailable === 0 && ngo.qtyTotal === 5, `${ngoName}: donation-only, no price, nothing on sale`);
    ok(db.donationBatches.some((b) => b.listingId === ngo.id) && !db.donationBatches.some((b) => b.listingId === sale.id), "only the NGO dish went to the charities");

    // ---------------- what the customer sees: a brand-new one, who may also pay at pickup
    const cc = await ctx(390, 844);
    const reg = await (await cc.request.post(base + "/api/auth/signup", { data: { name: "New Person", phone: "+91 94777 88899", password: "Test-pass-2026", role: "customer", mode: "register" } })).json();
    ok(reg.ok, `a brand-new customer signs up (${reg.code ?? "ok"})`);
    const c = await cc.newPage();
    const hidden = await c.goto(`${base}/c/listing/${ngo.id}`, { waitUntil: "networkidle" });
    ok(hidden!.status() === 404 || (await c.getByRole("button", { name: /Reserve/ }).count()) === 0, "a customer cannot reserve the NGO dish, even with its link");
    const listed = await (await cc.request.get(base + "/api/listings")).text();
    ok(listed.includes(sale.id) && !listed.includes(ngo.id), "customers' lists have the dish on sale and not the NGO dish");
    const refused = await (await cc.request.post(base + "/api/reservations", { data: { listingId: ngo.id, qty: 1, method: "pay_at_pickup" } })).json();
    ok(!refused.ok, `reserving it directly is refused (${refused.code})`);
    await c.goto(`${base}/c/listing/${sale.id}`, { waitUntil: "networkidle" });
    const pap = c.getByRole("radio", { name: /Pay at pickup/ });
    ok((await pap.isEnabled()) && !/unlocks after/i.test(await c.locator("main").innerText()), "pay at pickup is open to a customer with no completed pickups, with no 'unlocks after' note");
    await pap.check(); await shot(c, "03-pay-at-pickup");
    await c.getByRole("button", { name: /pay at pickup/i }).click(); await c.waitForURL(/\/c\/orders\/[\w-]+$/, { timeout: 20000 });
    ok(/SAP-\d+/.test(await c.locator("main").innerText()), "the order is placed and has a pickup pass");
    await c.goto(base + "/c/impact", { waitUntil: "networkidle" });
    ok(!/unlocks after/i.test(await c.locator("main").innerText()), "the impact page no longer mentions unlocking pay at pickup");

    // ---------------- what a charity sees
    const g = await (await signIn("u_joseph")).newPage(); await g.goto(base + "/n", { waitUntil: "networkidle" });
    const feed = await g.locator("main").innerText();
    ok(feed.includes(ngoName), `the charity is offered ${ngoName}`);
    await shot(g, "04-charity");
    console.log("\nALL PASSED. Screenshots:", SHOTS);
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
})().catch((e) => { console.error(e); process.exit(1); });
