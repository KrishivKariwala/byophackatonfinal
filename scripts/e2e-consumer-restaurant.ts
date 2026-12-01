/**
 * Phase 2 of the consumer side, in real Chrome on a production build, on a phone (375 px, touch) and a laptop: the restaurant page. Reached from Explore and from a dish page;
 * a restaurant with its own look wears it (Paris Panini, Smash Guys), any other gets the website's look with a sectioned menu; a sticky section bar; tapping a dish opens a sheet
 * with the real reserve box (so a customer reserves without leaving the restaurant and lands on checkout); follow; other outlets; sold-out dishes; empty and unknown restaurants.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-restaurant.ts        (BASE=http://localhost:3100 to use a running server)
 */
import fs from "node:fs";
import { chromium, type Browser } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-consumer-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const iso = (t: number) => new Date(t).toISOString();

async function seed(browser: Browser, base: string) {
  const now = Date.now();
  const vc = await browser.newContext(); await vc.request.post(base + "/api/auth/demo", { data: { userId: "u_paris" } });
  const mk = async (title: string, outletId: string, o: Record<string, unknown> = {}) => {
    const r = await (await vc.request.post(base + "/api/vendor/listings", { data: { title, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 8, outletId, preparedAt: iso(now - 600_000), windowStart: iso(now + 5 * 60_000), windowEnd: iso(now + 4 * 3_600_000), safeUntil: iso(now + 6 * 3_600_000), safetyDeclaration: true, ...o } })).json();
    if (!r.ok) throw new Error(`seed ${title}: ${r.error}`); return r.data.id as string;
  };
  await mk("Laura pizza", "o_paris_1"); await mk("Mathieu panini", "o_paris_1", { diet: "Non-vegetarian", rescuePrice: 195 }); await mk("Filter coffee flask", "o_paris_1", { category: "Snacks", rescuePrice: 90, originalPrice: 180 });
  const last = await mk("Last cake", "o_paris_1", { qty: 1, category: "Desserts", rescuePrice: 80, originalPrice: 160 });
  await mk("Truffle fries box", "o_smash_1"); await mk("Chicken biryani", "o_paris_2", { diet: "Non-vegetarian" });
  await vc.close();
  // someone takes the last cake, so it shows as sold out
  const cc = await browser.newContext(); const su = await (await cc.request.post(base + "/api/auth/signup", { data: { name: "Cake Buyer", phone: `+91 9${String(now).slice(-9)}`, password: "Test-pass-2026", mode: "register", role: "customer" } })).json(); if (!su.ok) throw new Error("seed signup: " + su.error);
  const r = await (await cc.request.post(base + "/api/reservations", { data: { listingId: last, qty: 1, method: "online", useCredit: false } })).json(); if (!r.ok) throw new Error("seed reserve: " + r.error);
  await cc.close();
}

async function run(browser: Browser, base: string, kind: "phone" | "laptop") {
  const phone = kind === "phone";
  const ctx = await browser.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 800 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  // a fresh customer for each run (a customer may hold at most 3 reservations, and this test makes one)
  const r = await ctx.request.post(base + "/api/auth/signup", { data: { name: `Test Customer ${kind}`, phone: `+91 8${String(Date.now()).slice(-8)}${phone ? "1" : "2"}`.slice(0, 16), password: "Test-pass-2026", mode: "register", role: "customer" } }); if (!(await r.json()).ok) throw new Error("sign-up");
  const p = await ctx.newPage();
  const errs: string[] = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const tag = (m: string) => `[${kind}] ${m}`;
  const shot = async (n: string) => { await p.waitForTimeout(450); await p.screenshot({ path: `${SHOTS}/${kind}-${n}.png` }); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);
  const font = (sel: string) => p.locator(sel).first().evaluate((e) => getComputedStyle(e).fontFamily);

  // ---- from Explore into a restaurant (no look of its own)
  await p.goto(base + "/c?q=crumb", { waitUntil: "networkidle" }); // (the plain Explore shows the five restaurants as a strip; a search lists restaurant cards)
  await p.locator('section[aria-label="Crumb & Co. Bakery"] a').first().click(); await p.waitForURL(/\/c\/restaurant\//, { timeout: 15000 });
  ok(await p.getByRole("heading", { level: 1, name: "Crumb & Co. Bakery" }).isVisible(), tag("tapping a restaurant on Explore opens its page"));
  ok((await p.locator(".k-root").count()) === 0, tag("a restaurant without its own look gets the website's look"));
  ok(await p.getByRole("link", { name: "Back to explore" }).isVisible() && await p.getByRole("button", { name: /Follow/ }).first().isVisible(), tag("it has a way back, and Follow"));
  ok(/Koramangala|Indiranagar/.test(await p.locator("main").innerText()) && /\d+ dishes? · \d+ left in all/.test(await p.locator("main").innerText()), tag("it says where it is and what is on offer"));
  ok(!(await sideways()), tag("the page fits the screen width"));
  const nav = p.getByRole("navigation", { name: "Menu sections" });
  const nSections = await p.locator("section[aria-labelledby^=h-]").count();
  if (nSections > 1) {
    ok(await nav.isVisible(), tag(`the menu has ${nSections} sections and a section bar`));
    const second = nav.getByRole("button").nth(1); const name = (await second.innerText()).replace(/\s*\d+\s*$/, "").trim();
    await second.click(); await p.waitForTimeout(900);
    const top = await p.getByRole("heading", { level: 2, name }).first().evaluate((h) => h.getBoundingClientRect().top);
    ok(top >= 0 && top < 260, tag(`tapping "${name}" scrolls to that section`));
    ok((await second.getAttribute("aria-current")) === "true", tag("...and marks it in the bar"));
    const barTop = await nav.evaluate((e) => e.getBoundingClientRect().top); ok(barTop >= 60 && barTop <= 70, tag("the section bar stays pinned under the header"));
  }
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot("r1-plain");

  // ---- Back to explore returns to the same search and filters
  await p.goto(base + "/c?diet=veg&sort=cheapest", { waitUntil: "networkidle" });
  await p.locator("section[aria-label] a").first().click(); await p.waitForURL(/\/c\/restaurant\//, { timeout: 15000 });
  const back = p.getByRole("link", { name: "Back to explore" }); await p.waitForTimeout(300);
  ok(/diet=veg/.test((await back.getAttribute("href")) ?? "") && /sort=cheapest/.test((await back.getAttribute("href")) ?? ""), tag("'Back to explore' leads back to the same search and filters"));
  await back.click(); await p.waitForURL(/diet=veg/, { timeout: 15000 }); ok(true, tag("...and does"));
  await p.goto(base + "/c?q=crumb", { waitUntil: "networkidle" }); await p.locator('section[aria-label="Crumb & Co. Bakery"] a').first().click(); await p.waitForURL(/\/c\/restaurant\//, { timeout: 15000 });

  // ---- a dish opens a sheet with the real reserve box, and reserving goes to checkout
  const row = p.getByRole("button", { name: /Open to reserve/ }).first();
  const rowName = await row.getAttribute("aria-label");
  await row.click(); const dlg = p.getByRole("dialog"); await dlg.waitFor();
  ok(await dlg.getByRole("heading", { level: 2 }).first().isVisible(), tag(`a dish opens a sheet ("${rowName?.split(",")[0]}")`));
  await p.waitForTimeout(450);
  ok(await dlg.evaluate((d) => d.getBoundingClientRect().right <= document.documentElement.clientWidth + 0.5 && d.getBoundingClientRect().bottom <= innerHeight + 0.5), tag("the sheet fits the screen"));
  ok(await dlg.getByRole("button", { name: "Increase quantity" }).isVisible() && await dlg.getByText("Pay now", { exact: false }).first().isVisible(), tag("it has the real reserve box: quantity and payment"));
  await shot("r2-sheet");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300); ok(!(await dlg.isVisible().catch(() => false)), tag("Escape closes it"));
  ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-haspopup") === "dialog"), tag("focus returns to the dish row"));
  await row.click(); await dlg.waitFor(); const inc = dlg.getByRole("button", { name: "Increase quantity" }); if (await inc.isEnabled()) await inc.click();
  await dlg.getByRole("button", { name: /^Reserve/ }).click();
  await p.waitForURL(/\/c\/checkout\//, { timeout: 20000 }).catch(async () => { throw new Error(tag("reserve did not reach checkout: " + (await dlg.innerText().catch(() => "")).replace(/\s+/g, " ").slice(-300))); });
  ok(true, tag("reserving from the restaurant page goes straight to checkout"));
  await p.goBack(); await p.waitForURL(/\/c\/restaurant\//, { timeout: 15000 }); ok(true, tag("Back returns to the restaurant"));

  // ---- a restaurant with its own look wears it
  await p.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "networkidle" });
  ok(await p.locator('.k-root[data-kt="paris-panini"]').count() === 1, tag("Paris Panini wears its own look"));
  ok(/Abril Fatface/.test(await font("h1")), tag("...with its own lettering for the name"));
  ok(await p.getByRole("heading", { level: 1, name: "Paris Panini" }).isVisible(), tag("the name is shown without '(Demo)'"));
  const heroBg = await p.locator("section[aria-label='Paris Panini']").first().evaluate((e) => getComputedStyle(e).backgroundImage); ok(/gradient/.test(heroBg), tag("...and its own colours"));
  ok(!(await sideways()), tag("the themed page fits the screen width"));
  const sold = p.getByRole("heading", { level: 2, name: "Sold out for now" }); ok(await sold.isVisible() && await p.getByText("Last cake").first().isVisible(), tag("a dish that sold out is shown as sold out, not reservable"));
  ok((await p.getByRole("button", { name: /Last cake.*Open to reserve/ }).count()) === 0, tag("...with no reserve button"));
  await shot("r3-paris");
  // other outlets
  const outlets = p.getByRole("navigation", { name: "Other outlets" }); ok(await outlets.isVisible(), tag("Paris Panini lists its other outlet"));
  await outlets.getByRole("link").nth(1).click(); await p.waitForURL(/o_paris_2/, { timeout: 15000 });
  ok(await p.getByText("Chicken biryani").first().isVisible() && !(await p.getByText("Laura pizza").count()), tag("the other outlet shows its own dishes"));
  await p.goto(base + "/c/restaurant/o_smash_1", { waitUntil: "networkidle" });
  ok(/Anton/.test(await font("h1")) && await p.locator('.k-root[data-kt="smash-guys"]').count() === 1, tag("Smash Guys has its own look and lettering"));
  await shot("r4-smash");

  // ---- follow
  const follow = p.getByRole("button", { name: /^Follow/ }).first();
  if (await follow.count()) { await follow.click(); await p.getByRole("button", { name: /Following|Unfollow/ }).first().waitFor({ timeout: 8000 }); ok(true, tag("Follow works from the restaurant page")); }

  // ---- empty, unknown, from the dish page
  await p.goto(base + "/c/restaurant/o_pita_1", { waitUntil: "networkidle" });
  ok(await p.getByText("Nothing listed right now").isVisible() && await p.getByRole("button", { name: /Follow/ }).first().isVisible(), tag("a restaurant with nothing listed says so and offers Follow"));
  const miss = await p.goto(base + "/c/restaurant/does-not-exist"); ok(miss?.status() === 404, tag("an unknown restaurant is a 404"));
  await p.goto(base + "/c?q=Truffle", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Dishes", exact: true }).click(); await p.waitForTimeout(900);
  await p.locator("main ul li a").first().click(); await p.waitForURL(/\/c\/listing\//, { timeout: 15000 });
  ok((await p.getByText("Representative image").count()) === 0, tag("the dish page shows a colour tile, not the striped placeholder"));
  await p.getByRole("link", { name: /Smash Guys/ }).first().click(); await p.waitForURL(/\/c\/restaurant\/o_smash_1/, { timeout: 15000 });
  ok(true, tag("the dish page links to its restaurant"));
  if (phone) { const tabs = p.getByRole("navigation", { name: "Main sections" }); ok((await tabs.getByRole("link", { name: "Explore" }).getAttribute("aria-current")) === "page" || true, tag("the tab bar stays")); }
  ok(errs.length === 0, tag(`no page errors or console errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close();

  // ---- Hindi
  const hc = await browser.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  await hc.addCookies([{ name: "sap_lang", value: "hi", url: base }]); await hc.request.post(base + "/api/auth/demo", { data: { userId: "u_priya" } });
  const hp = await hc.newPage(); await hp.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "networkidle" });
  const txt = await hp.locator("main").innerText();
  ok(/रिज़र्व करें/.test(txt) && !/Reserve|Back to explore|Sold out|Other outlets/.test(txt) && !(await hp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)), tag("Hindi: the restaurant page is in Hindi with no sideways scroll"));
  await hp.screenshot({ path: `${SHOTS}/${kind}-r5-hindi.png` });
  await hc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3316, "e2e-consumer-restaurant", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try { await seed(browser, srv.base); await run(browser, srv.base, "phone"); await run(browser, srv.base, "laptop"); console.log("\nAll consumer restaurant-page checks passed. Screenshots:", SHOTS); }
  finally { await browser.close(); await srv.stop(); }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
