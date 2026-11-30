/**
 * Today stays true and every screen follows an order, on a REAL deployment (BASE=https://...). It WRITES demo data (demo accounts), never moves the demo clock, and waits for the real
 * pickup window to open (about 3 minutes). The owner keeps ONE Today page open and never reloads it while:
 *   a listing is published -> a customer orders -> the owner marks it ready -> the order is handed over -> Analytics and Payouts show it -> the listing is cancelled and moves to Past listings
 * then a price-less donation: the charity claims it, the owner verifies the code, the charity logs the distribution, and the Distribution log page shows it, adds it up and exports it.
 * Usage: BASE=https://byophackatonfinal.vercel.app npx tsx scripts/live-today.ts
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.BASE; if (!BASE) throw new Error("set BASE");
const SHOTS = process.env.SHOTS || "/tmp/sap-live-today"; fs.mkdirSync(SHOTS, { recursive: true });
const results: { step: string; ok: boolean; note: string }[] = [];
const log = (ok: boolean, step: string, note = "") => { results.push({ step, ok, note }); console.log(`${ok ? "PASS " : "FAIL "} ${step}${note ? "  — " + note : ""}`); };
async function step<T>(name: string, fn: () => Promise<T>): Promise<T | undefined> { try { const r = await fn(); log(true, name, typeof r === "string" ? r : ""); return r; } catch (e) { log(false, name, String((e as Error).message ?? e).split("\n")[0].slice(0, 230)); return undefined; } }
const shot = async (p: Page, n: string) => { await p.screenshot({ path: `${SHOTS}/${n}.png` }).catch(() => undefined); };
const iso = (ms: number) => new Date(ms).toISOString();
const RUN = String(Date.now()).slice(-5);
const num = (s: string) => Number((s.match(/-?[\d,]+(\.\d+)?/) || ["0"])[0].replace(/,/g, ""));
const until = async (what: string, fn: () => Promise<boolean>, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return Date.now() - t0; await new Promise((r) => setTimeout(r, 300)); } throw new Error("never became true: " + what); };

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const ctx = async (id: string, vp = { width: 1280, height: 900 }) => { const c = await browser.newContext({ viewport: vp, locale: "en-IN" }); const r = await (await c.request.post(BASE + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in " + id + ": " + r.error); return c; };
  const state: Record<string, string> = {};
  try {
    const oc = await ctx("u_paris"), cc = await ctx("u_priya", { width: 390, height: 844 }), nc = await ctx("u_joseph");
    const v = await oc.newPage(); v.on("dialog", (d) => d.accept("Test finished")); const bad: string[] = []; v.on("pageerror", (e) => bad.push(String(e)));
    const tile = async (id: string) => num(await v.getByTestId(`tile-${id}-value`).innerText());
    const stat = async (p: Page, label: RegExp) => num(await p.locator(".card").filter({ hasText: label }).first().locator(".stat-num").innerText());
    await v.goto(BASE + "/v", { waitUntil: "networkidle" });
    const b0 = { live: await tile("live"), units: await tile("units"), soon: await tile("soon"), collected: await tile("collected") };
    log(true, "Today opens and shows the four tiles from the database", JSON.stringify(b0));
    const an0 = await oc.newPage(); await an0.goto(BASE + "/v/analytics", { waitUntil: "networkidle" }); const rec0 = await an0.getByText("₹ recovered").count() ? await stat(an0, /₹ recovered/) : 0;
    const po0 = await oc.newPage(); await po0.goto(BASE + "/v/payouts", { waitUntil: "networkidle" }); const gross0 = await po0.locator("tfoot td").count() ? num(await po0.locator("tfoot td").nth(1).innerText()) : 0;
    log(true, "baseline for Analytics and Payouts read", `₹ recovered ${rec0}, payouts gross ${gross0}`);
    await an0.close(); await po0.close();

    const t1 = Date.now(); state.start = String(t1 + 3 * 60_000);
    let listing: { id: string } | undefined;
    await step("the owner publishes a listing (pickup opens in 3 minutes); the open Today page picks it up without a reload", async () => {
      const mk = await (await oc.request.post(BASE + "/api/vendor/listings", { data: { title: "Live tile bread " + RUN, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 5, outletId: "6791ccdd-2811-5024-9704-83e6c3e77f4e", preparedAt: iso(t1 - 600_000), windowStart: iso(t1 + 3 * 60_000), windowEnd: iso(t1 + 100 * 60_000), safeUntil: iso(t1 + 6 * 3600_000), safetyDeclaration: true } })).json();
      if (!mk.ok) throw new Error(mk.error); listing = mk.data;
      const ms = await until("live +1 and units +5", async () => (await tile("live")) === b0.live + 1 && (await tile("units")) === b0.units + 5);
      await shot(v, "T1-listed"); return `Live listings ${b0.live}→${b0.live + 1}, Units left ${b0.units}→${b0.units + 5} in ${ms} ms`;
    });
    let paid: { reservationId: string } | undefined;
    await step("a customer reserves 2 and pays; Units left and Pickups in 30 minutes change on the open page", async () => {
      const hold = await (await cc.request.post(BASE + "/api/reservations", { data: { listingId: listing!.id, qty: 2, method: "online" } })).json(); if (!hold.ok) throw new Error(hold.error);
      const pr = await (await cc.request.post(BASE + `/api/checkout/${hold.data.holdId}/demo-pay`, { data: { outcome: "success" } })).json(); if (!pr.ok) throw new Error(pr.error); paid = pr.data;
      const ms = await until("units -2 and soon +1", async () => (await tile("units")) === b0.units + 3 && (await tile("soon")) === b0.soon + 1);
      await shot(v, "T2-ordered"); return `Units left ${b0.units + 3}, Pickups soon ${b0.soon + 1} in ${ms} ms; Collected still ₹${await tile("collected")}`;
    });
    const cp = await cc.newPage(); let code = "", ref = "";
    await step("the customer's pass shows the pickup code", async () => { await cp.goto(BASE + `/c/orders/${paid!.reservationId}`, { waitUntil: "networkidle" }); const t = await cp.locator("main").innerText(); code = (t.match(/\n(\d{4})\n/) || [])[1] ?? ""; ref = (t.match(/SAP-\d+/) || [])[0] ?? ""; if (!code) throw new Error("no code"); return `${ref}, code ${code}`; });
    await step("the owner marks it ready on the open page; the customer's pass turns READY by itself", async () => {
      await v.locator("div.card", { hasText: ref }).first().getByRole("button", { name: "Mark ready" }).click({ timeout: 20000 });
      await until("pass READY", async () => (await cp.getByText("READY FOR YOU").count()) > 0, 25000); await shot(cp, "T3-ready"); return "READY FOR YOU appeared on the customer's open pass";
    });
    const wait = Number(state.start) + 25_000 - Date.now(); if (wait > 0) { console.log(`...waiting ${Math.ceil(wait / 1000)} s for the pickup window to open (the demo clock is never moved)`); await new Promise((r) => setTimeout(r, wait)); }
    await step("the owner hands the order over with the code; Collected today rises on the open page", async () => {
      const sc = await oc.newPage(); await sc.goto(BASE + "/v/scan", { waitUntil: "networkidle" }); await sc.getByLabel("4-digit pickup code").fill(code); await sc.getByRole("button", { name: "Verify & hand over" }).click(); await sc.getByText(/VERIFIED/).first().waitFor({ timeout: 20000 });
      const ms = await until("collected +300", async () => (await tile("collected")) === b0.collected + 300); await shot(v, "T4-collected");
      if ((await tile("soon")) !== b0.soon) throw new Error("Pickups soon did not go back to " + b0.soon);
      return `Collected today ₹${b0.collected}→₹${b0.collected + 300} in ${ms} ms; Pickups soon back to ${b0.soon}`;
    });
    await step("Analytics and Payouts follow: +₹300 recovered, +₹300 gross", async () => {
      const an = await oc.newPage(); await an.goto(BASE + "/v/analytics", { waitUntil: "networkidle" }); const rec = await stat(an, /₹ recovered/);
      const po = await oc.newPage(); await po.goto(BASE + "/v/payouts", { waitUntil: "networkidle" }); const gross = num(await po.locator("tfoot td").nth(1).innerText());
      await shot(an, "T5-analytics"); await shot(po, "T5-payouts");
      if (rec !== rec0 + 300) throw new Error(`₹ recovered ${rec0}→${rec}, expected ${rec0 + 300}`); if (gross !== gross0 + 300) throw new Error(`gross ${gross0}→${gross}, expected ${gross0 + 300}`);
      return `₹ recovered ${rec0}→${rec}; payouts gross ${gross0}→${gross}`;
    });
    await step("the owner cancels the listing: it leaves Today at once and appears on Past listings (Cancelled) with what sold", async () => {
      const card = v.locator("table tr", { hasText: "Live tile bread " + RUN }).first(); const more = card.getByRole("button", { name: /More/ }); await more.scrollIntoViewIfNeeded(); await v.waitForTimeout(800); /* (a menu opened by a click that also scrolls the page is closed by that scroll, by design) */ await more.click(); await v.getByRole("menuitem", { name: /Cancel listing/ }).click();
      await until("live back", async () => (await tile("live")) === b0.live && (await tile("units")) === b0.units, 25000);
      await v.locator('header [aria-haspopup="menu"]').first().click(); await v.getByRole("menuitem", { name: /Past listings/ }).click(); await v.waitForURL(/\/v\/past/);
      const row = v.locator("table").getByTestId("past-row").filter({ hasText: "Live tile bread " + RUN }).first(); await row.waitFor({ timeout: 20000 }); const t = await row.innerText(); await shot(v, "T6-past");
      if (!/Cancelled/i.test(t) || !/2\s*\/\s*5/.test(t) || !/₹300/.test(t)) throw new Error("row says: " + t.replace(/\s+/g, " ").slice(0, 160));
      await v.getByRole("link", { name: /^Cancelled/ }).click(); await v.waitForURL(/status=cancelled/); if ((await v.locator("table").getByTestId("past-row").filter({ hasText: "Live tile bread " + RUN }).count()) !== 1) throw new Error("not under the Cancelled filter");
      return "on Past listings: Cancelled, 2 of 5 sold, ₹300 collected";
    });

    // ---------------- the charity's side
    const n = await nc.newPage(); n.on("pageerror", (e) => bad.push(String(e)));
    await n.goto(BASE + "/n/distribution", { waitUntil: "networkidle" });
    const d0 = { logged: num(await n.getByTestId("dist-logged").locator(".stat-num").innerText()), servings: num(await n.getByTestId("dist-servings").locator(".stat-num").innerText()), people: num(await n.getByTestId("dist-people").locator(".stat-num").innerText()) };
    log(true, "the charity's Distribution log opens", JSON.stringify(d0));
    let ncode = "";
    await step("a price-less donation is published, claimed by the charity and verified by the owner", async () => {
      const t2 = Date.now(); const don = await (await oc.request.post(BASE + "/api/vendor/listings", { data: { title: "Gift tray " + RUN, category: "Meals", diet: "Vegetarian", originalPrice: 0, rescuePrice: 0, donationOnly: true, qty: 6, outletId: "6791ccdd-2811-5024-9704-83e6c3e77f4e", preparedAt: iso(t2 - 600_000), windowStart: iso(t2 + 60_000), windowEnd: iso(t2 + 3 * 3600_000), safeUntil: iso(t2 + 6 * 3600_000), safetyDeclaration: true } })).json(); if (!don.ok) throw new Error(don.error);
      await n.goto(BASE + "/n", { waitUntil: "networkidle" }); await n.locator("li").filter({ hasText: "Gift tray " + RUN }).first().getByRole("button", { name: /Claim all/ }).click(); await n.getByText("Show this collection code to the vendor:").first().waitFor({ timeout: 20000 });
      ncode = ((await n.locator("#mine-h ~ ul").innerText()).match(/collection code[^\d]*(\d{4})/i) || [])[1] ?? ""; if (!ncode) throw new Error("no code");
      await v.goto(BASE + "/v", { waitUntil: "networkidle" }); await v.getByLabel("NGO collection code").first().fill(ncode); await v.getByRole("button", { name: "Verify handover" }).first().click(); await v.getByText(/Handover verified/).first().waitFor({ timeout: 20000 });
      return `collected with code ${ncode}`;
    });
    await step("the donation waits under “Collected, not logged yet”; the charity logs servings, people and place", async () => {
      await n.goto(BASE + "/n/distribution", { waitUntil: "networkidle" }); const pend = n.getByTestId("dist-pending").filter({ hasText: "Gift tray " + RUN }); await pend.waitFor({ timeout: 20000 }); await shot(n, "T7-pending");
      await pend.getByRole("button", { name: "Log distribution" }).click(); await n.getByLabel(/Servings distributed/).fill("18"); await n.getByLabel(/People reached/).fill("12"); await n.getByLabel(/Centre or place served/).fill("Hope Shelter dining hall"); await n.getByLabel(/Notes/).fill("Served at dinner");
      await n.getByRole("button", { name: "Save log" }).click(); const row = n.getByTestId("dist-row").filter({ hasText: "Gift tray " + RUN }); await row.waitFor({ timeout: 20000 }); await shot(n, "T8-logged");
      return "saved: it is in the history at once";
    });
    await step("the totals add up (+1 donation, +18 servings, +12 people) and it is no longer pending", async () => {
      const d1 = { logged: num(await n.getByTestId("dist-logged").locator(".stat-num").innerText()), servings: num(await n.getByTestId("dist-servings").locator(".stat-num").innerText()), people: num(await n.getByTestId("dist-people").locator(".stat-num").innerText()) };
      if (d1.logged !== d0.logged + 1 || d1.servings !== d0.servings + 18 || d1.people !== d0.people + 12) throw new Error(`${JSON.stringify(d0)} → ${JSON.stringify(d1)}`);
      if ((await n.getByTestId("dist-pending").filter({ hasText: "Gift tray " + RUN }).count()) !== 0) throw new Error("still pending");
      return `${d0.logged}→${d1.logged} logged, ${d0.servings}→${d1.servings} servings, ${d0.people}→${d1.people} people`;
    });
    await step("it is still there after a fresh load (it is in the database), and the CSV download has it", async () => {
      await n.goto(BASE + "/n/distribution", { waitUntil: "networkidle" }); if ((await n.getByTestId("dist-row").filter({ hasText: "Gift tray " + RUN }).count()) !== 1) throw new Error("not found after reload");
      const csv = await nc.request.get(BASE + "/api/ngo/distribution/export"); const body = await csv.text(); if (csv.status() !== 200 || !body.includes("Gift tray " + RUN) || !body.includes("People reached")) throw new Error("csv " + csv.status());
      const anon = await browser.newContext(); const code2 = (await anon.request.get(BASE + "/api/ngo/distribution/export")).status(); if (![401, 403].includes(code2)) throw new Error("anonymous export gave " + code2); return "stays after reload; CSV downloads; anonymous download refused";
    });
    await step("the restaurant's Donations card says what was served", async () => { await v.goto(BASE + "/v", { waitUntil: "networkidle" }); const t = await v.locator("#don-h").locator("xpath=ancestor::section[1]").innerText(); if (!t.includes("18")) throw new Error("not shown"); return "18 servings shown on the owner's page"; });
    log(bad.length === 0, "no page errors in any browser", bad.join(" | ").slice(0, 200));
  } finally {
    await browser.close().catch(() => undefined);
    const fails = results.filter((r) => !r.ok);
    console.log(`\n===== ${results.length - fails.length}/${results.length} checks passed on ${BASE}. Created: dish "Live tile bread ${RUN}" (cancelled, 2 sold), donation "Gift tray ${RUN}" (collected, logged).`);
    if (fails.length) { console.log("FAILED:"); for (const f of fails) console.log(" -", f.step, "|", f.note); process.exitCode = 1; }
  }
})().catch((e) => { console.error("FATAL", e); process.exit(1); });
