/**
 * Phase 1 of the consumer side, in real Chrome on a production build, on a phone (375 px, touch) and a laptop: the Explore screen (search with typo and Hindi
 * tolerance, suggestions, one-tap moods, deep filters in a sheet, sorting, restaurants / dishes / map, Decide for me, saved filters, Back restores the choices,
 * empty and error states) and the phone bottom tab bar.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-explore.ts        (BASE=http://localhost:3100 to use a running server)
 * Screenshots go to $SHOTS (default /tmp/sap-consumer-shots).
 */
import fs from "node:fs";
import { chromium, type Browser } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-consumer-shots"; fs.mkdirSync(SHOTS, { recursive: true });

async function run(browser: Browser, base: string, kind: "phone" | "laptop") {
  const phone = kind === "phone";
  const ctx = await browser.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 800 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  const r = await ctx.request.post(base + "/api/auth/demo", { data: { userId: "u_priya" } }); if (!(await r.json()).ok) throw new Error("sign-in");
  const p = await ctx.newPage();
  const errs: string[] = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const tag = (m: string) => `[${kind}] ${m}`;
  const shot = async (n: string) => { await p.waitForTimeout(450); await p.screenshot({ path: `${SHOTS}/${kind}-${n}.png` }); };
  const search = () => p.getByRole("combobox", { name: /Search dishes/ });
  const settle = async () => { await p.waitForTimeout(700); await p.waitForFunction(() => !document.querySelector("[aria-busy=true]"), null, { timeout: 15000 }).catch(() => undefined); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);
  const count = async () => Number(((await p.locator("p[aria-live=polite]").first().innerText()).match(/^(\d+)/) || [])[1] ?? "0");
  const dishesView = async () => { await p.getByRole("button", { name: "Dishes", exact: true }).click(); await settle(); };

  await p.goto(base + "/c", { waitUntil: "networkidle" });
  ok(await p.getByRole("heading", { level: 1, name: /What would you like to rescue/ }).isVisible(), tag("the first screen asks one question: what would you like to rescue?"));
  ok(await search().isVisible(), tag("search is on the first screen"));
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth)), tag("no sideways scroll"));
  ok((await p.getByText("Representative image").count()) === 0 && (await p.getByText("Representative · contents vary").count()) === 0, tag("no striped 'representative image' placeholders"));
  const nav = p.getByRole("navigation", { name: "Main sections" });
  if (phone) {
    ok(await nav.isVisible() && (await nav.getByRole("link").count()) === 5, tag("the phone has a bottom bar with 5 labelled tabs (Explore, Live, Street, Orders, You)"));
    ok((await nav.getByRole("link", { name: "Explore" }).getAttribute("aria-current")) === "page", tag("...and the current tab is marked"));
    const box = await nav.boundingBox(); const ribbon = await p.getByRole("note").boundingBox();
    ok(!ribbon || !box || ribbon.y + ribbon.height <= box.y + 1, tag("the test-version label sits above the bar, not on top of it"));
  } else ok(!(await nav.isVisible()), tag("the laptop has no bottom bar"));
  await shot("1-explore");
  // the plain Explore: the view switch and the "Walk the street" banner come first, then the five restaurants, once each, and nothing repeats them below
  const feat = p.getByTestId("featured");
  const names = await feat.locator("li b, li h3").evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  ok(names.length === 5 && new Set(names).size === 5, tag(`the plain Explore shows five restaurants, each once (${names.join(", ")})`));
  ok((await p.locator("section[aria-label]").count()) === 0, tag("...and no list of the same restaurants repeats them underneath"));
  const yOf = async (loc: import("playwright-core").Locator) => (await loc.first().boundingBox())!.y;
  const yToggle = await yOf(p.getByRole("group", { name: "How to show results" })), yBanner = await yOf(p.getByRole("link", { name: /Walk the street/ })), yFeat = await yOf(feat);
  ok(yToggle < yFeat && yBanner < yFeat, tag("the view switch and the Walk the street banner sit above the five restaurants"));
  // a search lists what it found, a restaurant with two outlets as ONE card that says where else it has food
  await p.goto(base + "/c?q=box", { waitUntil: "networkidle" });
  const cardNames = await p.locator("section[aria-label]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  ok(cardNames.length >= 1 && new Set(cardNames).size === cardNames.length, tag(`a search lists each restaurant once, even with two outlets (${cardNames.join(", ")})`));
  ok(await p.getByText(/Also in /).first().isVisible(), tag("...a restaurant with two outlets says where else it has food"));
  await p.goto(base + "/c", { waitUntil: "networkidle" });
  const total0 = await count(); ok(total0 >= 5,  tag(`the feed says how much there is (${total0} dishes)`));
  for (const b of await p.locator("main button:visible, main a:visible").all()) { const bb = await b.boundingBox(); if (bb && bb.height < 43.5 && bb.width < 300 && !(await b.evaluate((e) => e.closest("ul")?.getAttribute("aria-label")?.startsWith("Dishes from")))) { const txt = (await b.innerText().catch(() => "")).slice(0, 30); if (txt) throw new Error(tag(`tap target under 44px: "${txt}" (${Math.round(bb.height)}px)`)); } }
  console.log("PASS ", tag("tap targets are at least 44px"));

  // ---- the header's menus (account, language, notifications, the top menu) open ON TOP of the sticky search bar, also when the page is scrolled
  for (const scrolled of [false, true]) {
    if (scrolled) { await p.evaluate(() => window.scrollTo(0, 500)); await p.waitForTimeout(300); }
    const menus = p.locator("header button[aria-haspopup=menu]:visible, header button[aria-haspopup=dialog]:visible"); const nMenus = await menus.count();
    ok(nMenus >= 3, tag(`the header has ${nMenus} menus${scrolled ? " (page scrolled)" : ""}`));
    for (let i = 0; i < nMenus; i++) {
      const b = menus.nth(i); const name = (await b.getAttribute("aria-label")) ?? `menu ${i}`; await b.click();
      const menu = p.getByRole("menu").or(p.getByRole("dialog")); await menu.waitFor({ timeout: 5000 });
      const onTop = await menu.evaluate((m) => { const r = m.getBoundingClientRect(); const pts = [[r.left + 14, r.top + 14], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 14, r.bottom - 14], [r.right - 14, r.top + 14]]; return pts.every(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && m.contains(e); }); });
      ok(onTop, tag(`the "${name}" menu opens on top of the search bar${scrolled ? " (page scrolled)" : ""}`));
      ok(await menu.evaluate((m) => { const r = m.getBoundingClientRect(); return r.left >= -0.5 && r.right <= document.documentElement.clientWidth + 0.5; }), tag(`...and sits fully inside the screen (not cut off at an edge)`));
      await p.keyboard.press("Escape"); await p.waitForTimeout(150);
      if (await menu.isVisible().catch(() => false)) await p.mouse.click(5, 5);
    }
    if (scrolled) { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200); }
  }

  // ---- search: words, typos, Hindi
  ok(!(await sideways()), tag("the restaurants view fits the screen width (nothing makes the page wider than the screen)"));
  await dishesView();
  ok(!(await sideways()), tag("the dishes view fits the screen width"));
  await search().fill("biryani"); await settle();
  const bir = await p.locator("main ul li h3").allInnerTexts(); ok(bir.length > 0 && bir.every((x) => /biryani/i.test(x)), tag(`searching biryani finds only biryani (${bir.length})`));
  ok(p.url().includes("q=biryani"), tag("the search is in the page address (shareable, Back works)"));
  await search().fill("biriyani"); await settle(); ok((await p.locator("main ul li h3").count()) === bir.length, tag("a typo ('biriyani') finds the same dishes"));
  ok(await p.getByText(/similar words/).isVisible(), tag("...and says it used similar words"));
  await search().fill("बिरयानी"); await settle(); ok((await p.locator("main ul li h3").count()) === bir.length, tag("the Hindi word finds the same dishes"));
  await search().fill("zzzzqq"); await settle(); ok(await p.getByText("Nothing here yet").isVisible(), tag("a search with no match shows a clear empty state"));
  await shot("2-empty");
  await p.getByRole("button", { name: "Clear all" }).first().click(); await settle(); ok((await count()) === total0, tag("'Clear all' brings everything back"));

  // ---- suggestions
  await search().fill(""); await search().click(); await p.getByRole("listbox").waitFor({ timeout: 8000 });
  const opts = await p.getByRole("option").allInnerTexts(); ok(opts.length >= 3 && opts.some((o) => /dish/.test(o)), tag(`focusing the search offers what is popular now (${opts.length} suggestions)`));
  await shot("3-suggestions");
  await search().fill("bre"); await p.waitForTimeout(500); ok((await p.getByRole("option", { name: /Bread/ }).count()) >= 1, tag("typing 'bre' suggests Bread"));
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await settle(); ok(/bread/i.test(await search().inputValue()), tag("keyboard: arrow and Enter pick a suggestion"));
  await p.getByRole("button", { name: "Clear search" }).click(); await p.keyboard.press("Escape"); await settle();

  // ---- moods
  const veg = p.getByRole("button", { name: "Veg", exact: true }).first();
  await veg.click(); await settle(); ok((await veg.getAttribute("aria-pressed")) === "true" && p.url().includes("diet=veg"), tag("the Veg mood is on and in the address"));
  const marks = await p.locator('main ul li [role=img][aria-label="Non-vegetarian"]').count(); ok(marks === 0, tag("...and no non-vegetarian dish is shown"));
  await veg.click(); await settle(); ok((await count()) === total0, tag("tapping the mood again turns it off"));

  // ---- filter sheet
  const filtersBtn = p.getByRole("button", { name: /^Filters/ });
  await filtersBtn.click(); const dlg = p.getByRole("dialog", { name: "Filters" }); await dlg.waitFor();
  ok(await dlg.isVisible(), tag("the Filters sheet opens as a dialog"));
  await p.waitForTimeout(450); // (the sheet rises into place)
  ok(await dlg.evaluate((d) => d.getBoundingClientRect().right <= document.documentElement.clientWidth + 0.5) && !(await sideways()), tag("the sheet fits inside the screen (not wider, not cut off)"));
  ok(await dlg.evaluate((d) => d.getBoundingClientRect().bottom <= innerHeight + 0.5), tag("...and its buttons are on screen, not below the fold"));
  ok(await p.evaluate(() => document.getElementById("c-page")?.hasAttribute("inert")), tag("the page behind is inert while it is open"));
  ok(await dlg.evaluate((d) => d.contains(document.activeElement)), tag("focus moves into the sheet"));
  await shot("4-filters");
  for (const group of ["Sort by", "Diet", "Avoid allergens", "Price", "Cuisine", "Kind of food", "Distance", "Rating", "Discount", "Pickup time", "Surprise bags", "Saved filters"]) ok(await dlg.getByText(group, { exact: true }).first().isVisible().catch(() => false) || (await dlg.getByText(group, { exact: true }).count()) > 0, tag(`the sheet has: ${group}`));
  await dlg.getByRole("button", { name: "Egg", exact: true }).first().focus(); await p.keyboard.press("Space"); await settle();
  ok(await dlg.evaluate((d) => d.contains(document.activeElement) && document.activeElement?.textContent === "Egg"), tag("using a filter does not move focus away from it"));
  await p.keyboard.press("Space"); await settle();
  await dlg.getByRole("button", { name: "Non-veg", exact: true }).click(); await settle();
  await dlg.getByLabel(/^To/).fill("200"); await settle();
  const n1 = await count(); ok(n1 < total0 && n1 > 0, tag(`Non-veg and up to ₹200 narrows the list (${n1})`));
  ok(new RegExp(`Show ${n1} dishes`).test(await dlg.getByRole("button", { name: /Show \d+ dishes/ }).innerText()), tag("the sheet's button states the live count"));
  await dlg.getByRole("button", { name: "Cheapest", exact: true }).click(); await settle();
  await dlg.getByRole("button", { name: /Show \d+ dishes/ }).click();
  ok(!(await dlg.isVisible().catch(() => false)), tag("'Show' closes the sheet"));
  ok(await p.evaluate(() => document.activeElement?.textContent?.includes("Filters") ?? false), tag("focus returns to the Filters button"));
  ok(/\d/.test(await filtersBtn.getByLabel(/filters on/).innerText().catch(() => "")), tag("the Filters button shows how many are on"));
  await dishesView();
  const prices = (await p.locator("main ul li .price-tag").allInnerTexts()).map((x) => Number(x.replace(/\D/g, ""))); ok(prices.length > 0 && prices.every((x) => x <= 200) && prices.every((x, i) => i === 0 || x >= prices[i - 1]), tag("sorted cheapest first and all within ₹200"));
  ok((await p.locator('main ul li [role=img][aria-label="Vegetarian"]').count()) === 0, tag("only non-veg dishes remain"));
  await filtersBtn.click(); await dlg.waitFor(); await p.keyboard.press("Escape"); await p.waitForTimeout(300); ok(!(await dlg.isVisible().catch(() => false)), tag("Escape closes the sheet"));

  // ---- saved filters
  await filtersBtn.click(); await dlg.waitFor();
  await dlg.getByLabel("Name, like “Dinner under ₹150”").fill("Cheap non-veg"); await dlg.getByRole("button", { name: "Save", exact: true }).click();
  ok(await dlg.getByRole("button", { name: "Cheap non-veg", exact: true }).isVisible(), tag("a set of filters can be saved"));
  await dlg.getByRole("button", { name: "Clear all" }).click(); await settle();
  await dlg.getByRole("button", { name: "Cheap non-veg", exact: true }).click(); await settle();
  ok(p.url().includes("diet=nonveg") && p.url().includes("max=200"), tag("...and applied again with one tap"));

  // ---- Back restores the choices
  const href = await p.locator("main ul li a").first().getAttribute("href"); const before = p.url();
  await p.locator("main ul li a").first().click(); await p.waitForURL(/\/c\/listing\//, { timeout: 15000 });
  if (phone) ok((await nav.getByRole("link", { name: "Explore" }).getAttribute("aria-current")) === "page", tag("on a dish page the Explore tab stays marked"));
  await p.goBack(); await p.waitForURL((u) => u.toString() === before || u.search.includes("diet=nonveg"), { timeout: 15000 }); await settle();
  ok(p.url().includes("diet=nonveg") && p.url().includes("max=200") && (await count()) === n1, tag(`Back from a dish ${href} restores the filters and the same ${n1} dishes`));

  // ---- leaving by another door keeps the screen in step with the address
  if (phone) {
    await p.goto(base + "/c?q=bread&diet=veg", { waitUntil: "networkidle" });
    ok((await search().inputValue()) === "bread", tag("a shared address fills in the search box"));
    await nav.getByRole("link", { name: "Explore" }).click(); await settle(); await p.waitForTimeout(500);
    ok((await search().inputValue()) === "" && !p.url().includes("q="), tag("tapping the Explore tab clears the search and the chips with the address"));
    await veg.click(); await settle(); ok(p.url().includes("diet=veg"), tag("...and the next change still reaches the address"));
    await veg.click(); await settle();
  }

  // ---- Decide for me
  if (await p.getByRole("button", { name: "Clear all" }).count()) { await p.getByRole("button", { name: "Clear all" }).first().click(); await settle(); }
  await p.getByRole("button", { name: "Decide for me" }).click(); const dd = p.getByRole("dialog", { name: "Try this one" }); await dd.waitFor();
  await dd.getByRole("heading", { level: 3 }).waitFor({ timeout: 10000 });
  const first = await dd.getByRole("heading", { level: 3 }).innerText();
  ok((await dd.locator("ul li").count()) >= 1, tag(`Decide for me picks "${first}" and says why`));
  ok(/\/c\/listing\//.test((await dd.getByRole("link", { name: "Reserve this" }).getAttribute("href")) ?? ""), tag("...with a link to reserve it"));
  await shot("5-decide");
  await dd.getByRole("button", { name: "Show me another" }).click(); await p.waitForTimeout(900);
  ok((await dd.getByRole("heading", { level: 3 }).innerText()) !== first, tag("'Show me another' gives a different dish"));
  await p.keyboard.press("Escape");

  // ---- map, deep link, errors
  await p.getByRole("button", { name: "Map", exact: true }).click(); await settle(); ok(!(await sideways()), tag("the map view fits the screen width")); ok(await p.locator("main svg[role=group]").first().isVisible(), tag("the map view shows"));
  await p.getByRole("button", { name: "Restaurants", exact: true }).click();
  await p.goto(base + "/c?diet=nonveg&max=200&sort=cheapest&view=dishes", { waitUntil: "networkidle" });
  ok((await count()) === n1 && (await filtersBtn.getByLabel(/filters on/).count()) === 1, tag("a shared link opens with the same filters already applied"));

  // ---- tabs and the You page
  await p.goto(base + "/c/you", { waitUntil: "networkidle" });
  ok(await p.getByRole("heading", { level: 1, name: /Priya/ }).isVisible() && (await p.getByRole("link", { name: /My impact|Impact/ }).count()) >= 1, tag("the You page lists impact and following"));
  if (phone) { ok((await nav.getByRole("link", { name: "You" }).getAttribute("aria-current")) === "page", tag("the You tab is marked there")); await nav.getByRole("link", { name: "Orders" }).click(); await p.waitForURL(/\/c\/orders/); ok(true, tag("the Orders tab opens the orders")); }
  ok(errs.length === 0, tag(`no page errors or console errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close();

  // ---- Hindi
  const hc = await browser.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  await hc.addCookies([{ name: "sap_lang", value: "hi", url: base }]); await hc.request.post(base + "/api/auth/demo", { data: { userId: "u_priya" } });
  const hp = await hc.newPage(); await hp.goto(base + "/c", { waitUntil: "networkidle" });
  ok(await hp.getByRole("heading", { level: 1, name: /बचाना/ }).isVisible() && !(await hp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth)), tag("Hindi: the screen is in Hindi with no sideways scroll"));
  await hp.screenshot({ path: `${SHOTS}/${kind}-hindi.png` });
  await hc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3314, "e2e-consumer", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try { await run(browser, srv.base, "phone"); await run(browser, srv.base, "laptop"); console.log("\nAll consumer Explore checks passed. Screenshots:", SHOTS); }
  finally { await browser.close(); await srv.stop(); }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
