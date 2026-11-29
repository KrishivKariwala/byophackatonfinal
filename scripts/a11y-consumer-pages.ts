/**
 * Accessibility check (axe-core, WCAG A/AA) of the customer's Explore screens, in English, Hindi and Kannada, on a phone and a laptop: the restaurants view, the dishes
 * view, the map, an empty search, the search suggestions, the Filters sheet, the Decide for me sheet and the You page. Also fails on sideways scroll.
 * Usage: npm run build && npx tsx scripts/a11y-consumer-pages.ts        (BASE=http://localhost:3100 to use a running server)
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3315, "a11y-consumer", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  let blocking = 0, other = 0, n = 0;
  try {
    // dishes for the three restaurants that have their own look, so their pages have something to show
    const vc = await browser.newContext(); await vc.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } });
    const nowMs = Date.now(), iso = (x: number) => new Date(x).toISOString();
    for (const [title, outletId, extra] of [["Laura panini", "o_paris_1", {}], ["Mathieu panini", "o_paris_1", { diet: "Non-vegetarian" }], ["Filter coffee flask", "o_paris_1", { category: "Snacks" }], ["Truffle fries box", "o_smash_1", {}], ["Margherita box", "o_pita_2", {}]] as [string, string, object][]) {
      const r = await (await vc.request.post(srv.base + "/api/vendor/listings", { data: { title, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 6, outletId, preparedAt: iso(nowMs - 600_000), windowStart: iso(nowMs + 5 * 60_000), windowEnd: iso(nowMs + 4 * 3_600_000), safeUntil: iso(nowMs + 6 * 3_600_000), safetyDeclaration: true, ...extra } })).json();
      if (!r.ok) throw new Error(`seed ${title}: ${r.error}`);
    }
    await vc.close();
    for (const locale of ["en", "hi", "kn"]) for (const [w, h] of [[375, 812], [1280, 800]]) {
      const ctx = await browser.newContext({ locale: "en-IN", viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
      await ctx.addCookies([{ name: "sap_lang", value: locale, url: srv.base }]);
      await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } });
      const page = await ctx.newPage();
      const check = async (label: string, act?: (p: Page) => Promise<void>) => {
        await page.waitForTimeout(250);
        if (act) { await act(page); await page.waitForTimeout(600); }
        await page.addScriptTag({ content: AXE });
        const res: { id: string; impact: string; help: string; nodes: unknown[]; ex: string[] }[] = await page.evaluate(`axe.run({ exclude: [['.k-tag']] }, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa"] } }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, ex: v.nodes.slice(0, 2).map(n => n.target.join(' ') + ' :: ' + ((n.any && n.any[0] && n.any[0].message) || '').slice(0, 140)) })))`);
        n++;
        for (const v of res) { console.log(`${locale} ${w}px ${label}: ${v.impact} ${v.id} (${v.nodes} nodes) ${v.help}${v.id === "label-content-name-mismatch" ? "" : "\n     " + v.ex.join("\n     ")}`); if (v.impact === "serious" || v.impact === "critical") blocking++; else other++; }
        if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth)) { console.log(`${locale} ${w}px ${label}: sideways scroll`); blocking++; }
      };
      const go = async (path: string) => { await page.goto(srv.base + path, { waitUntil: "networkidle" }); await page.waitForTimeout(500); };
      await go("/c"); await check("restaurants");
      await go("/c?view=dishes"); await check("dishes");
      await go("/c?view=map"); await check("map");
      await go("/c?q=zzzzqq"); await check("empty search");
      await go("/c"); await check("suggestions", async (p) => { await p.getByRole("combobox", { name: /./ }).first().click(); await p.getByRole("listbox").waitFor({ timeout: 8000 }); });
      await go("/c"); await check("filters sheet", async (p) => { await p.getByTestId("cx-filters").click(); await p.getByRole("dialog").waitFor({ timeout: 8000 }); await p.waitForTimeout(400); });
      await go("/c"); await check("decide sheet", async (p) => { await p.getByTestId("cx-decide").click(); await p.getByRole("dialog").waitFor({ timeout: 8000 }); await p.getByRole("dialog").getByRole("heading", { level: 3 }).waitFor({ timeout: 10000 }); await p.waitForTimeout(400); });
      await go("/c/you"); await check("you");
      // Phase 5: alerts, the orders list, a pickup pass with its tools (and the full-screen pass), a dish sheet with the price alert open
      await go("/c/alerts"); await check("alerts");
      await go("/c/orders"); await check("orders");
      const passHref = await page.locator("a[href^='/c/orders/']").first().getAttribute("href");
      if (passHref) {
        await go(passHref); await check("pickup pass");
        if (await page.getByTestId("cx-pass-here").count()) await check("full-screen pass", async (p) => { await p.getByTestId("cx-pass-here").click(); await p.getByRole("dialog").waitFor({ timeout: 8000 }); });
      }
      await go("/c/passport"); await check("rescue passport");
      await go("/c/restaurant/o_paris_1"); await check("dish sheet with the price alert open", async (p) => { await p.locator("button[aria-haspopup=dialog]").first().click(); await p.getByRole("dialog").waitFor({ timeout: 8000 }); await p.getByTestId("cx-pa-open").click(); await p.waitForTimeout(300); });
      // the Walking Street: its swipe lane with the plain list, its 3D street, a search street, the weather moods, an empty search
      for (const mode of ["lane", "3d"]) {
        await page.evaluate((m) => { try { localStorage.setItem("sap-street-mode", m); } catch { /* ignore */ } }, mode);
        await go("/c/street");
        await check(`street ${mode}`, async (p) => { if (mode === "3d") { await p.getByTestId("street-3d").waitFor({ timeout: 30000 }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(1500); } });
      }
      await page.evaluate(() => { try { localStorage.setItem("sap-street-mode", "lane"); } catch { /* ignore */ } });
      for (const [path, label] of [["/c/street?q=pizza", "pizza street"], ["/c/street?weather=night", "street at night"], ["/c/street?weather=rain", "street in rain"], ["/c/street?weather=clear", "street in sun"], ["/c/street?q=zzzzqq", "street, nothing found"]]) { await go(path); await check(label); }
      await go("/c?q=pizza"); await check("explore with the street banner");
      for (const [id, label] of [["o_1", "restaurant (plain look)"], ["o_paris_1", "restaurant (Paris Panini look)"], ["o_smash_1", "restaurant (Smash Guys look)"], ["o_pita_2", "restaurant (Pizza Bakery look)"], ["o_pita_1", "restaurant (nothing listed)"]]) { await go(`/c/restaurant/${id}`); await check(label); }
      await go("/c/restaurant/o_paris_1"); await check("restaurant dish sheet", async (p) => { await p.locator("button[aria-haspopup=dialog]").first().click(); await p.getByRole("dialog").waitFor({ timeout: 8000 }); await p.waitForTimeout(400); });
      await go("/c/restaurant/o_paris_1/walk?door=1"); await check("walk-in door", async (p) => { await p.waitForSelector(".k-skip", { timeout: 40000 }); });
      await check("walk-in kitchen", async (p) => { await p.click(".k-skip"); await p.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(3000); });
      await check("walk-in dish sheet", async (p) => { await p.getByRole("navigation").filter({ has: p.getByRole("button") }).last().getByRole("button").first().click(); await p.getByRole("dialog").waitFor({ timeout: 20000 }); await p.waitForTimeout(500); });
      await ctx.close();
    }
  } finally { await browser.close(); await srv.stop(); }
  console.log(`\n${n} page checks: ${blocking} serious/critical, ${other} minor`);
  process.exit(blocking ? 1 : 0);
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
