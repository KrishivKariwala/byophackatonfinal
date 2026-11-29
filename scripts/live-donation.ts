/**
 * Just the donation loop of scripts/live-flows.ts, on a REAL deployment: the owner Quick-lists a DONATION-ONLY item, the charity claims it in its feed, the owner verifies the charity's code.
 * It WRITES to the database it is pointed at (demo accounts). Usage: BASE=https://byophackatonfinal.vercel.app npx tsx scripts/live-donation.ts
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";

const BASE = process.env.BASE; if (!BASE) throw new Error("set BASE");
const SHOTS = process.env.SHOTS || "/tmp/sap-live-donation"; fs.mkdirSync(SHOTS, { recursive: true });
const results: { step: string; ok: boolean; note: string }[] = [];
const log = (ok: boolean, step: string, note = "") => { results.push({ step, ok, note }); console.log(`${ok ? "PASS " : "FAIL "} ${step}${note ? "  — " + note : ""}`); };
async function step<T>(name: string, fn: () => Promise<T>): Promise<T | undefined> { try { const r = await fn(); log(true, name, typeof r === "string" ? r : ""); return r; } catch (e) { log(false, name, String((e as Error).message ?? e).split("\n")[0].slice(0, 220)); return undefined; } }
const shot = async (p: Page, n: string) => { await p.screenshot({ path: `${SHOTS}/${n}.png` }).catch(() => undefined); };
const RUN = String(Date.now()).slice(-5), title = process.env.TITLE || "Donation test bread " + RUN; // (TITLE=... skips the Quick list steps and uses a donation already published)

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const owner = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN" }), ngo = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN" });
  try {
    for (const [c, id] of [[owner, "u_paris"], [ngo, "u_joseph"]] as const) { const r = await (await c.request.post(BASE + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in " + id); }
    const v = await owner.newPage(); v.on("dialog", (d) => d.accept()); const n = await ngo.newPage(); const bad: string[] = []; v.on("pageerror", (e) => bad.push(String(e))); n.on("pageerror", (e) => bad.push(String(e)));
    let code = "";
    if (!process.env.TITLE) await step("Quick list: from the kitchen, open “List another item”", async () => {
      await v.goto(BASE + "/v/outlets", { waitUntil: "networkidle" }); await v.locator('section[aria-label="Paris Panini"]').getByRole("link", { name: /Enter kitchen/ }).first().click();
      await v.waitForSelector(".k-skip", { timeout: 40000 }); await v.click(".k-skip"); const more = v.getByRole("link", { name: /List another item/ }); await more.waitFor({ timeout: 40000 }); await more.click(); await v.waitForURL(/\/v\/new\?outlet=/, { timeout: 20000 });
    });
    if (!process.env.TITLE) await step("Quick list: donation-only (no price), vegetarian, food-safety box, Publish now", async () => {
      await v.getByLabel(/Food title/).fill(title); await v.getByRole("checkbox", { name: /Donation-only/ }).check(); await v.waitForTimeout(500);
      const priceBoxes = await v.getByLabel(/Original price/).count(); if (priceBoxes !== 0) throw new Error("the price boxes should be hidden for a donation-only item"); await shot(v, "D1-donation-form");
      await v.getByRole("button", { name: "in 5 min" }).click(); // (open the pickup in 5 minutes)
      const safe = await v.evaluate(`(function(){ var d = new Date(Date.now() + 6 * 3600 * 1000); var z = function(n){ return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes()); })()`) as string;
      await v.getByLabel(/Safe to eat until/).fill(safe); // (a donation-only item has no price, so the form cannot suggest this time: the owner sets it)
      await v.getByRole("radio", { name: /Vegetarian/ }).check({ force: true }); await v.getByRole("checkbox", { name: /Food-safety declaration|confirm this food/ }).check();
      await v.getByRole("button", { name: /Publish now/ }).click(); await v.waitForURL(/\/v\/kitchen\?outlet=/, { timeout: 30000 }).catch(async (e) => { await shot(v, "D1-publish-problem"); const alerts = await v.locator("[role=alert], .text-tomato").allInnerTexts(); throw new Error("did not publish: " + alerts.join(" / ").slice(0, 160) + " | " + e.message.split("\n")[0]); }); await shot(v, "D1-published"); return `“${title}” published, back in the kitchen`;
    });
    await step("the charity sees it in its feed (Available now)", async () => { await n.goto(BASE + "/n", { waitUntil: "networkidle" }); await n.getByText(title).first().waitFor({ timeout: 25000 }); await shot(n, "D2-ngo-feed"); return (await n.locator("#open-h").textContent()) ?? ""; });
    await step("the charity claims it and gets a collection code", async () => {
      await n.locator("li").filter({ hasText: title }).first().getByRole("button", { name: /Claim all/ }).click(); await n.getByText("Show this collection code to the vendor:").first().waitFor({ timeout: 25000 });
      code = ((await n.locator("#mine-h ~ ul").innerText()).match(/collection code[^\d]*(\d{4})/i) || [])[1] ?? ""; // (not the batch reference DON-1234) if (!code) throw new Error("no code shown"); await shot(n, "D3-claimed"); return `claimed, collection code ${code}`;
    });
    await step("the owner enters the charity's collection code in the Donations section of the dashboard", async () => {
      await v.goto(BASE + "/v", { waitUntil: "networkidle" }); await v.getByLabel("NGO collection code").first().fill(code); await v.getByRole("button", { name: "Verify handover" }).first().click();
      await v.getByText(/Handover verified/i).first().waitFor({ timeout: 25000 }); await shot(v, "D4-verified"); return "handed over and recorded";
    });
    await step("the charity's page shows it as collected", async () => { await n.goto(BASE + "/n", { waitUntil: "networkidle" }); await n.getByText(/Collected/).first().waitFor({ timeout: 20000 }); await shot(n, "D5-collected"); });
    log(bad.length === 0, "no page errors", bad.join(" | ").slice(0, 200));
  } finally {
    await browser.close().catch(() => undefined); const fails = results.filter((r) => !r.ok);
    console.log(`\n===== ${results.length - fails.length}/${results.length} donation steps passed on ${BASE} (created: “${title}”)`);
    if (fails.length) { console.log("FAILED:"); for (const f of fails) console.log(" -", f.step, "|", f.note); process.exitCode = 1; }
  }
})().catch((e) => { console.error("FATAL", e); process.exit(1); });
