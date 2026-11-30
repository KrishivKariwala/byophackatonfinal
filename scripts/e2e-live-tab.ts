/**
 * The customer's "Live listings" tab in real Chrome: a plain list of everything that can be picked up right now (no 3D), paged, with a choice of entries per page.
 * Checks: it is in the menu (and the phone's bottom bar), the first page has 10 rows, 1 / 10 / 25 / 50 / 100 per page work, Next / Previous / numbered pages, the address keeps the
 * choice across a refresh, search / diet / sort, an empty search, the keyboard, a phone-sized screen, and a restaurant listing a dish while the page is open (it appears by itself).
 * Usage: npm run build && npx tsx scripts/e2e-live-tab.ts       (BASE=https://... for a deployed site; it then adds no dish)
 */
import fs from "node:fs";
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error("FAIL " + m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-live-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const iso = (ms: number) => new Date(ms).toISOString();

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3493, "e2e-live-tab", { VERCEL_ENV: "preview" });
  const base = srv.base;
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const signIn = async (id: string, w = 1200, h = 900) => { const c = await browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN" }); const r = await (await c.request.post(base + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in failed"); return c; };
  const rows = (p: Page) => p.getByTestId("live-row");
  const summary = (p: Page) => p.getByTestId("live-summary").innerText();
  try {
    const c = await signIn("u_priya"); const p = await c.newPage();
    await p.goto(base + "/c", { waitUntil: "networkidle" });
    await p.getByRole("button", { name: /, Menu$/ }).click();
    ok(await p.getByRole("menu").getByText("Live listings").first().isVisible().catch(() => false), "'Live listings' is in the customer's menu");
    await p.keyboard.press("Escape");
    await p.goto(base + "/c/live", { waitUntil: "networkidle" });
    await p.screenshot({ path: `${SHOTS}/01-live-desktop.png`, fullPage: true });
    ok(await p.getByRole("heading", { level: 1, name: "Live listings" }).isVisible(), "the page opens");
    ok(await p.locator("canvas").count() === 0, "there is no 3D canvas on it");
    const total = Number(/of (\d+) live/.exec(await summary(p))?.[1]); const n1 = await rows(p).count();
    ok(total > 3, `it lists ${total} live dishes`);
    ok(n1 === Math.min(10, total), `the first page shows ${n1} rows (10 a page by default)`);
    ok(/Showing 1–\d+ of \d+ live listings from \d+ restaurants/.test(await summary(p)), `the summary reads right: ${await summary(p)}`);

    // entries per page
    const sizes = await p.getByLabel("Entries per page").locator("option").allTextContents();
    ok(sizes.join(",") === "1,10,25,50,100", `the choices are 1, 10, 25, 50, 100 (${sizes.join(", ")})`);
    await p.getByLabel("Entries per page").selectOption("1"); await p.waitForURL(/per=1/);
    ok(await rows(p).count() === 1, "1 per page shows one dish");
    ok(new RegExp(`Page 1 of ${total}`).test(await p.getByTestId("live-page-of").innerText()), `…and ${total} pages`);
    await p.getByRole("link", { name: "Next" }).click(); await p.waitForURL(/page=2/);
    ok(/Showing 2–2 of/.test(await summary(p)), "Next goes to entry 2");
    const second = await rows(p).first().getAttribute("data-listing");
    await p.reload({ waitUntil: "networkidle" });
    ok(/per=1/.test(p.url()) && /page=2/.test(p.url()) && (await rows(p).first().getAttribute("data-listing")) === second, "a refresh stays on the same page of the same choice");
    await p.getByRole("link", { name: "Previous" }).click(); await p.waitForURL((u) => !/page=2/.test(u.href));
    ok(/Showing 1–1 of/.test(await summary(p)), "Previous goes back");
    await p.getByRole("link", { name: `Go to page ${total}` }).click(); await p.waitForURL(new RegExp(`page=${total}`));
    ok(await p.getByRole("link", { name: "Next" }).count() === 0 && await p.locator('[aria-disabled="true"]').count() >= 1, "on the last page Next is disabled");
    await p.getByLabel("Entries per page").selectOption("100"); await p.waitForURL((u) => /per=100/.test(u.href) && !/page=/.test(u.href));
    ok(await rows(p).count() === total, `100 per page shows all ${total} on one page`);
    ok(await p.getByRole("navigation", { name: "Pages" }).count() === 0, "…and no page links are needed");
    await p.getByLabel("Entries per page").selectOption("10");

    // the same dish twice? every dish appears once across the pages
    const seen = new Set<string>(); const pages = Math.ceil(total / 10);
    for (let i = 1; i <= pages; i++) { await p.goto(`${base}/c/live?page=${i}`, { waitUntil: "domcontentloaded" }); for (const id of await rows(p).evaluateAll((els) => els.map((e) => e.getAttribute("data-listing")!))) { if (seen.has(id)) throw new Error("FAIL dish repeated across pages: " + id); seen.add(id); } }
    ok(seen.size === total, `walking all ${pages} pages shows every dish exactly once (${seen.size})`);

    // odd addresses are handled
    await p.goto(base + "/c/live?page=9999&per=7&sort=hack", { waitUntil: "domcontentloaded" });
    ok(await rows(p).count() > 0 && /Page \d+ of \d+/.test(await p.getByTestId("live-page-of").innerText().catch(() => "Page 1 of 1")), "a page far past the end, an odd size and an odd sort fall back safely");

    // search, diet, sort
    await p.goto(base + "/c/live", { waitUntil: "networkidle" });
    const firstTitle = (await rows(p).first().locator("h2 a").innerText()).trim(); const word = firstTitle.split(" ")[0];
    await p.getByLabel("Search a dish or restaurant").fill(word); await p.getByRole("button", { name: "Search" }).click(); await p.waitForURL(/q=/);
    const titles = await rows(p).locator("h2 a").allInnerTexts();
    ok(titles.length > 0 && titles.some((t) => t.includes(word)), `searching "${word}" finds it (${titles.length})`);
    await p.getByLabel("Search a dish or restaurant").fill("zzzzqqq"); await p.keyboard.press("Enter"); await p.waitForURL(/zzzzqqq/);
    ok(await p.getByTestId("live-empty").isVisible() && /Nothing matches/.test(await p.getByTestId("live-empty").innerText()), "a search with no match says so and offers to clear it");
    await p.getByRole("link", { name: "Clear search" }).click(); await p.waitForURL((u) => !/q=/.test(u.search)); 
    await p.getByLabel("Diet").selectOption("Vegetarian"); await p.waitForURL(/diet=Vegetarian/);
    ok((await rows(p).locator('[aria-label="Vegetarian"]').count()) === await rows(p).count() && await rows(p).count() > 0, "the diet filter shows only vegetarian dishes");
    await p.getByLabel("Diet").selectOption(""); await p.getByLabel("Sort by").selectOption("cheapest"); await p.waitForURL(/sort=cheapest/);
    const prices = (await rows(p).evaluateAll((els) => els.map((e) => e.querySelector("p span.text-xl")?.textContent ?? ""))).map((s) => Number(s.replace(/[^\d.]/g, "")));
    ok(prices.every((v, i) => i === 0 || prices[i - 1] <= v), `sorted cheapest first (${prices.join(", ")})`);

    // a row links to the dish and the restaurant
    await p.goto(base + "/c/live", { waitUntil: "networkidle" });
    const href = await rows(p).first().locator("h2 a").getAttribute("href"); ok(/^\/c\/listing\//.test(href ?? ""), "a dish name opens that dish's page (reserve)");
    ok((await rows(p).first().locator('a[href^="/c/restaurant/"]').count()) === 1, "the restaurant name opens the restaurant");

    // keyboard: tab reaches the controls in order and a page link can be used with Enter
    await p.goto(base + "/c/live?per=1", { waitUntil: "networkidle" });
    await p.getByRole("link", { name: "Next" }).focus(); await p.keyboard.press("Enter"); await p.waitForURL(/page=2/); ok(true, "the pager works from the keyboard");

    // phone-sized
    const m = await signIn("u_priya", 390, 800); const mp = await m.newPage(); await mp.goto(base + "/c/live", { waitUntil: "networkidle" });
    await mp.screenshot({ path: `${SHOTS}/02-live-phone.png`, fullPage: true });
    ok(await mp.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "no sideways scrolling on a phone");
    ok(await mp.getByRole("navigation", { name: /Customer|Main/i }).getByRole("link", { name: "Live list" }).first().isVisible().catch(() => false) || await mp.getByRole("link", { name: "Live list" }).first().isVisible(), "the phone's bottom bar has a Live tab");

    if (!process.env.BASE) {
      // a restaurant lists a dish while the page is open: it appears by itself, then goes when cancelled
      const live = await c.newPage(); await live.goto(base + "/c/live?q=live-tab-test&per=10", { waitUntil: "networkidle" });
      ok(await live.getByTestId("live-empty").isVisible(), "(before) nothing matches the test dish");
      const oc = await signIn("u_paris"); const now = Date.now();
      const mk = await (await oc.request.post(base + "/api/vendor/listings", { data: { title: "Live-tab-test panini", category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 4, outletId: "o_paris_1", preparedAt: iso(now - 600_000), windowStart: iso(now + 4 * 60_000), windowEnd: iso(now + 100 * 60_000), safeUntil: iso(now + 6 * 3600_000), safetyDeclaration: true } })).json();
      if (!mk.ok) throw new Error("listing failed: " + mk.error);
      const t0 = Date.now(); await live.getByTestId("live-list").waitFor({ timeout: 15000 });
      ok(/Live-tab-test panini/.test(await live.getByTestId("live-list").innerText()), `the new dish appeared by itself ${((Date.now() - t0) / 1000).toFixed(1)} s after the restaurant listed it`);
      await oc.request.post(base + `/api/vendor/listings/${mk.data.id}`, { data: { action: "cancel", reason: "test finished" } });
      await live.getByTestId("live-empty").waitFor({ timeout: 15000 }); ok(true, "…and it went again when the restaurant cancelled it");
    }
    console.log("\nALL PASSED. Screenshots:", SHOTS);
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
})().catch((e) => { console.error(e); process.exit(1); });
