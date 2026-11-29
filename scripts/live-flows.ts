/**
 * The listing -> claim -> hand-over loop on a REAL deployment (BASE=https://...), driven through the screens like a person would:
 *   B1  the restaurant owner opens Paris Panini's kitchen, picks a dish, adds it to the cart and publishes it
 *   B2  a customer (phone) finds it on the restaurant page, reserves it and "pays" (simulated payment)
 *   B3  the owner marks it ready, the customer's pass turns READY, the owner verifies the 4-digit code (waits for the pickup window to open; never moves the demo clock)
 *   B4  the owner Quick-lists a DONATION-ONLY item
 *   B5  the charity finds it in its feed and claims it (gets a collection code)
 *   B6  the owner verifies the charity's collection code
 * It WRITES to the database it is pointed at (demo accounts only). Usage: BASE=https://byophackatonfinal.vercel.app npx tsx scripts/live-flows.ts
 */
import fs from "node:fs";
import { chromium, type BrowserContext, type Page } from "playwright-core";

const BASE = process.env.BASE; if (!BASE) throw new Error("set BASE");
const SHOTS = process.env.SHOTS || "/tmp/sap-live"; fs.mkdirSync(SHOTS, { recursive: true });
const results: { step: string; ok: boolean; note: string }[] = [];
const log = (ok: boolean, step: string, note = "") => { results.push({ step, ok, note }); console.log(`${ok ? "PASS " : "FAIL "} ${step}${note ? "  — " + note : ""}`); };
async function step<T>(name: string, fn: () => Promise<T>): Promise<T | undefined> { try { const r = await fn(); log(true, name, typeof r === "string" ? r : ""); return r; } catch (e) { log(false, name, String((e as Error).message ?? e).split("\n")[0].slice(0, 220)); return undefined; } }
const shot = async (p: Page, n: string) => { await p.screenshot({ path: `${SHOTS}/${n}.png` }).catch(() => undefined); };
const RUN = String(Date.now()).slice(-5);
const state: Record<string, string> = {};

async function signIn(ctx: BrowserContext, id: string) { const r = await (await ctx.request.post(BASE + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error(`sign-in ${id}: ${r.error}`); return r; }

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const owner = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN" });
  const cust = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "en-IN" });
  const ngo = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN" });
  try {
    await step("sign in: owner, customer, charity (demo accounts)", async () => { await signIn(owner, "u_paris"); await signIn(cust, "u_priya"); await signIn(ngo, "u_joseph"); });
    const v = await owner.newPage(); v.on("dialog", (d) => d.accept());
    const bad: string[] = []; v.on("pageerror", (e) => bad.push(String(e)));

    // ---------------- B1: list a dish from the 3D kitchen
    let dish = "";
    await step("B1 the owner's restaurant page lists Paris Panini with its outlets", async () => {
      await v.goto(BASE + "/v/outlets", { waitUntil: "networkidle" });
      const sec = v.locator('section[aria-label="Paris Panini"]'); await sec.waitFor({ timeout: 20000 });
      const n = await sec.getByRole("link", { name: /Enter kitchen/ }).count(); if (n < 2) throw new Error("expected 2 outlets, saw " + n);
      await shot(v, "B1-owner-hub"); return `${n} outlets`;
    });
    await step("B1 the owner walks through the door into Paris Panini's kitchen", async () => {
      await v.locator('section[aria-label="Paris Panini"]').getByRole("link", { name: /Enter kitchen/ }).first().click();
      await v.waitForSelector(".k-skip", { timeout: 40000 }); await shot(v, "B1-door"); await v.click(".k-skip");
      await v.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 90000 }); await v.waitForTimeout(3500); await shot(v, "B1-kitchen");
      const m = v.url().match(/outlet=([\w-]+)/); state.outlet = m?.[1] ?? ""; return "kitchen is open";
    });
    await step("B1 the owner picks a dish, sets 4 portions and adds it to the cart", async () => {
      await v.locator(".k-tag button").first().click(); const dlg = v.getByRole("dialog"); await dlg.waitFor({ timeout: 15000 });
      dish = ((await dlg.getAttribute("aria-label")) ?? "").trim(); await dlg.getByRole("button", { name: "4", exact: true }).click(); await v.waitForTimeout(500);
      await shot(v, "B1-dish-sheet"); await dlg.getByRole("button", { name: "Add to cart" }).click(); await v.waitForTimeout(600); return `${dish} × 4`;
    });
    await step("B1 the owner publishes it from the cart", async () => {
      await v.getByRole("button", { name: /View cart|Cart/i }).last().click(); const cart = v.getByRole("dialog", { name: /Your cart/i }); await cart.waitFor({ timeout: 10000 });
      await shot(v, "B1-cart"); await cart.getByRole("button", { name: /Publish \d+ dish/ }).click();
      await cart.getByText(/Your food is live/i).waitFor({ timeout: 40000 }); await shot(v, "B1-published"); state.listedAt = String(Date.now()); return "published: “Merci! Your food is live.”";
    });

    // ---------------- B2: the customer finds it and reserves it
    const c = await cust.newPage(); const cbad: string[] = []; c.on("pageerror", (e) => cbad.push(String(e)));
    let code = "", ref = "";
    await step("B2 the customer opens Paris Panini on Explore and sees the new dish", async () => {
      await c.goto(BASE + "/c?q=" + encodeURIComponent(dish.split(" ")[0]), { waitUntil: "networkidle" });
      const card = c.locator('a[href^="/c/listing/"]').filter({ hasText: dish }).first(); await card.waitFor({ timeout: 25000 });
      state.listingHref = (await card.getAttribute("href")) ?? ""; await shot(c, "B2-explore-search"); return `${dish} → ${state.listingHref}`;
    });
    await step("B2 the customer opens the dish and reserves it (online, simulated payment)", async () => {
      await c.goto(BASE + state.listingHref, { waitUntil: "networkidle" }); await shot(c, "B2-listing");
      await c.getByRole("button", { name: /Reserve & pay/ }).click(); await c.waitForURL(/\/c\/checkout\//, { timeout: 25000 }); await shot(c, "B2-checkout");
      await c.getByRole("button", { name: /Simulate successful payment/ }).click(); await c.waitForURL(/\/c\/orders\/[\w-]+$/, { timeout: 30000 });
      const head = await c.locator("main").innerText(); code = (head.match(/\n(\d{4})\n/) || [])[1] ?? ""; ref = (head.match(/SAP-\d+/) || [])[0] ?? "";
      if (!code || !ref) throw new Error("no pickup pass found on the order page"); await shot(c, "B2-pass"); state.ref = ref; return `order ${ref}, pickup code ${code}`;
    });

    // ---------------- B4/B5/B6 do not need to wait, so run the donation loop now; B3 (hand-over) comes after the pickup window opens
    const donTitle = "Donation test bread " + RUN;
    await step("B4 Quick list: the owner opens “List another item” from the kitchen", async () => {
      await v.goto(BASE + `/v/kitchen?outlet=${state.outlet}&door=1`, { waitUntil: "domcontentloaded" });
      await v.waitForSelector(".k-skip", { timeout: 40000 }); await v.click(".k-skip");
      const more = v.getByRole("link", { name: /List another item/ }); await more.waitFor({ timeout: 40000 }); await more.click(); await v.waitForURL(/\/v\/new\?outlet=/, { timeout: 20000 }); await shot(v, "B4-quick-list");
    });
    await step("B4 Quick list: fill it in as DONATION-ONLY and publish now", async () => {
      await v.getByLabel(/Food title/).fill(donTitle);
      await v.getByRole("checkbox", { name: /Donation-only/ }).check(); await v.waitForTimeout(400);
      // (a donation-only item has no price: the form hides the price boxes once this is ticked)
      await v.getByRole("button", { name: "in 5 min" }).click(); // (open the pickup in 5 minutes)
      const safe = await v.evaluate(`(function(){ var d = new Date(Date.now() + 6 * 3600 * 1000); var z = function(n){ return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes()); })()`) as string;
      await v.getByLabel(/Safe to eat until/).fill(safe); // (a donation-only item has no price, so the form cannot suggest this time: the owner sets it)
      await v.getByRole("radio", { name: /Vegetarian/ }).check({ force: true });
      await v.getByRole("checkbox", { name: /Food-safety declaration|confirm this food/ }).check(); await shot(v, "B4-filled");
      await v.getByRole("button", { name: /Publish now/ }).click(); await v.waitForURL(/\/v\/kitchen\?outlet=/, { timeout: 30000 }).catch(async (e) => { await shot(v, "D1-publish-problem"); const alerts = await v.locator("[role=alert], .text-tomato").allInnerTexts(); throw new Error("did not publish: " + alerts.join(" / ").slice(0, 160) + " | " + e.message.split("\n")[0]); }); await shot(v, "B4-published"); return `“${donTitle}” published, back in the kitchen`;
    });
    const n = await ngo.newPage(); const nbad: string[] = []; n.on("pageerror", (e) => nbad.push(String(e)));
    let ngoCode = "";
    await step("B5 the charity sees the donation in its feed", async () => {
      await n.goto(BASE + "/n", { waitUntil: "networkidle" }); await n.getByText(donTitle).first().waitFor({ timeout: 20000 }); await shot(n, "B5-ngo-feed");
      return (await n.locator("#open-h").textContent()) ?? "";
    });
    await step("B5 the charity claims it and gets a collection code", async () => {
      const li = n.locator("li").filter({ hasText: donTitle }).first(); await li.getByRole("button", { name: /Claim all/ }).click();
      await n.getByText("Show this collection code to the vendor:").first().waitFor({ timeout: 25000 });
      const t = await n.locator("#mine-h ~ ul").innerText(); ngoCode = (t.match(/collection code[^\d]*(\d{4})/i) || [])[1] ?? ""; // (not the batch reference DON-1234) if (!ngoCode) throw new Error("no code shown"); await shot(n, "B5-ngo-claimed"); return `collection code ${ngoCode}`;
    });
    await step("B6 the owner enters the charity's collection code in the Donations section of the dashboard", async () => {
      await v.goto(BASE + "/v", { waitUntil: "networkidle" }); await v.getByLabel("NGO collection code").first().fill(ngoCode); await v.getByRole("button", { name: "Verify handover" }).first().click();
      await v.getByText(/Handover verified/i).first().waitFor({ timeout: 25000 }); await shot(v, "B6-donation-verified"); return "donation handed over and recorded";
    });
    await step("B6 the charity's page shows it as collected", async () => {
      await n.goto(BASE + "/n", { waitUntil: "networkidle" }); await n.getByText(/Collected/).first().waitFor({ timeout: 20000 }); await shot(n, "B6-ngo-collected");
    });

    // ---------------- B3: hand-over of the customer's order. The kitchen opens pickup 20 minutes after publishing; the app refuses the code until then (the demo clock is never moved)
    if (ref) {
      await step("B3 the owner sees the order on Live orders and marks it ready", async () => {
        await v.goto(BASE + "/v", { waitUntil: "networkidle" }); await v.getByText(ref).first().waitFor({ timeout: 20000 }); await shot(v, "B3-live-orders");
        const card = v.locator("div.card", { hasText: ref }).first(); await card.getByRole("button", { name: "Mark ready" }).click(); await v.waitForTimeout(1500);
      });
      await step("B3 the customer's pass switches to READY FOR YOU", async () => { await c.goto(BASE + "/c/orders", { waitUntil: "networkidle" }); await c.getByText(ref).first().click().catch(() => undefined); await c.getByText("READY FOR YOU").first().waitFor({ timeout: 25000 }); await shot(c, "B3-pass-ready"); });
      await step("B3 before the pickup window opens the app refuses the code, afterwards it hands the order over", async () => {
        let refused = false, said = "";
        for (let i = 0; i < 60; i++) {
          await v.goto(BASE + "/v/scan", { waitUntil: "networkidle" }); await v.getByLabel("4-digit pickup code").fill(code); await v.getByRole("button", { name: "Verify & hand over" }).click(); await v.waitForTimeout(3500);
          said = (await v.locator("main").innerText()).replace(/\s+/g, " ");
          if (/VERIFIED/.test(said)) { await shot(v, "B3-handover"); return `${refused ? "refused first (" + "pickup not open yet" + "), then " : ""}order ${ref} picked up`; }
          if (/Pickup opens/i.test(said)) refused = true; else throw new Error("unexpected answer: " + said.slice(0, 160));
          await new Promise((r) => setTimeout(r, 30_000));
        }
        throw new Error("the pickup window never opened: " + said.slice(0, 160));
      });
      await step("B3 the customer's order now shows as picked up", async () => { await c.goto(BASE + "/c/orders", { waitUntil: "networkidle" }); await c.getByText(ref).first().waitFor({ timeout: 20000 }); const t = await c.locator("main").innerText(); if (!/Picked up/i.test(t)) throw new Error("not shown as picked up"); await shot(c, "B3-picked-up"); });
    }
    log(bad.length + cbad.length + nbad.length === 0, "no page errors in any browser", [...bad, ...cbad, ...nbad].join(" | ").slice(0, 200));
  } finally {
    await browser.close().catch(() => undefined);
    const fails = results.filter((r) => !r.ok);
    console.log(`\n===== ${results.length - fails.length}/${results.length} steps passed. Created on ${BASE}: dish “${state.listingHref ?? "?"}”, order ${state.ref ?? "-"}, donation “Donation test bread ${RUN}”`);
    if (fails.length) { console.log("FAILED STEPS:"); for (const f of fails) console.log(" -", f.step, "|", f.note); process.exitCode = 1; }
  }
})().catch((e) => { console.error("FATAL", e); process.exit(1); });
