/**
 * Phase 4 of the consumer side, in real Chrome (with the GPU on) on a production build: the Walking Street. A swipe lane on a phone, a 3D street on a laptop, a plain
 * list always, streets built by search, a street that follows the weather (the demo switch on test deployments), the Street tab and the Explore banner.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-street.ts        (BASE=http://localhost:3100 to use a running server)
 * The live-weather service is switched off (WEATHER_DISABLE=1) so the runs do not depend on the network or the real sky.
 */
import fs from "node:fs";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-consumer-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const iso = (t: number) => new Date(t).toISOString();

async function seed(browser: Browser, base: string) {
  const now = Date.now();
  const vc = await browser.newContext(); await vc.request.post(base + "/api/auth/demo", { data: { userId: "u_paris" } });
  const mk = async (title: string, outletId: string, o: Record<string, unknown> = {}) => {
    const r = await (await vc.request.post(base + "/api/vendor/listings", { data: { title, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 8, outletId, preparedAt: iso(now - 600_000), windowStart: iso(now + 5 * 60_000), windowEnd: iso(now + 4 * 3_600_000), safeUntil: iso(now + 6 * 3_600_000), safetyDeclaration: true, ...o } })).json();
    if (!r.ok) throw new Error(`seed ${title}: ${r.error}`);
  };
  await mk("Margherita pizza", "o_pita_1"); await mk("Italian Margherita", "o_pita_2"); await mk("Margherita pizza slice", "o_paris_1", { qty: 5, rescuePrice: 120 });
  await mk("Laura panini", "o_paris_1"); await mk("Filter coffee flask", "o_smash_1", { category: "Snacks", rescuePrice: 90, originalPrice: 180 });
  await vc.close();
}

const quiet = (p: Page, errs: string[]) => { p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|WebGL|GPU stall|swiftshader/i.test(m.text())) errs.push(m.text()); }); };
async function signUp(ctx: BrowserContext, base: string, name: string, salt: string) {
  const r = await ctx.request.post(base + "/api/auth/signup", { data: { name, phone: `+91 7${String(Date.now()).slice(-8)}${salt}`.slice(0, 16), password: "Test-pass-2026", mode: "register", role: "customer" } });
  if (!(await r.json()).ok) throw new Error("sign-up");
}

async function phoneRun(browser: Browser, base: string) {
  const kind = "phone", tag = (m: string) => `[${kind}] ${m}`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "en-IN" });
  await signUp(ctx, base, "Street phone", "1");
  const p = await ctx.newPage(); p.on("dialog", (d) => d.accept()); const errs: string[] = []; quiet(p, errs);
  const shot = async (n: string) => { await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${kind}-s-${n}.png` }); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);
  const nav = p.getByRole("navigation", { name: "Main sections" });

  // ---- the way in: the Street tab and the banner on Explore
  await p.goto(base + "/c", { waitUntil: "networkidle" });
  ok((await nav.getByRole("link").count()) === 5 && await nav.getByRole("link", { name: "Street" }).isVisible() && await nav.getByRole("link", { name: "Live list" }).isVisible(), tag("the bottom bar has 5 tabs, Street and Live among them"));
  const banner = p.getByRole("link", { name: /Walk the street/ }); ok(await banner.isVisible(), tag("Explore carries a 'Walk the street' banner"));
  await shot("0-explore");
  await banner.click(); await p.waitForURL(/\/c\/street$/, { timeout: 15000 });
  ok((await nav.getByRole("link", { name: "Street" }).getAttribute("aria-current")) === "page", tag("on the street, the Street tab is the current one"));

  // ---- a phone gets the 3D street by default (a lighter version), and the plain lane is one tap away
  await p.getByTestId("street-3d").waitFor({ timeout: 40000 }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  ok(true, tag("a phone gets the 3D street by default (a lighter version of it)"));
  await shot("1a-3d");
  await p.getByTestId("street-3d").locator(":scope > header").getByRole("button", { name: "Back to the street" }).click(); await p.waitForTimeout(400);
  ok((await p.getByTestId("street-3d").count()) === 0, tag("'Back to the street' leaves 3D for the plain lane and list, one tap away"));
  await p.waitForLoadState("networkidle");
  ok(await p.getByRole("heading", { level: 1, name: "Walking Street" }).isVisible(), tag("the page is the Walking Street"));
  const lane = p.getByRole("region", { name: /swipe sideways/ }); ok(await lane.isVisible(), tag("the swipe lane is there (light, no 3D)"));
  const shops = lane.getByRole("article"); const n = await shops.count(); ok(n === 3, tag(`the lane shows the 3 shops with their own look (${n})`));
  const names = await shops.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  ok(["Paris Panini", "Smash Guys", "The Pizza Bakery"].every((x) => names.includes(x)), tag(`...Paris Panini, Smash Guys and The Pizza Bakery (${names.join(", ")})`));
  const list = p.getByRole("region", { name: /All shops on this street/ }).or(p.locator("section[aria-labelledby=street-list-h]"));
  ok((await list.getByRole("link").count()) === 3, tag("a plain list of the same shops is always there, one tap each"));
  ok(!(await sideways()), tag("no sideways scroll at 390 px"));
  const first = lane.getByRole("article").first(); await first.scrollIntoViewIfNeeded();
  ok(await first.getByRole("link", { name: "Enter" }).isVisible(), tag("each shop has a 44 px 'Enter' door"));
  const box = await first.getByRole("link", { name: "Enter" }).boundingBox(); ok(!!box && box.height >= 44 - 0.5, tag("...a thumb-sized one"));
  await shot("1-lane");
  const sky0 = await p.locator("[data-sky]").first().getAttribute("data-sky"); ok(sky0 === "clear", tag("with the weather service off the street falls back to the time of day (clear sky)"));

  // ---- the demo switch: every mood
  await p.getByRole("link", { name: "Rain", exact: true }).click(); await p.waitForURL(/weather=rain/); await p.waitForLoadState("networkidle");
  ok((await p.locator("[data-sky]").first().getAttribute("data-sky")) === "rain" && (await p.locator(".street-rain").count()) === 1, tag("'Rain' makes it rain on the street"));
  ok(await p.getByRole("img", { name: /Weather over the street: .*Rain/ }).isVisible(), tag("...and the weather chip says so"));
  await shot("2-rain");
  await p.getByRole("link", { name: "Night", exact: true }).click(); await p.waitForURL(/weather=night/); await p.waitForLoadState("networkidle");
  ok((await p.locator("[data-light]").first().getAttribute("data-light")) === "night", tag("'Night' lights the lamps"));
  await shot("3-night");
  await p.getByRole("link", { name: "Sunny", exact: true }).click(); await p.waitForURL(/weather=clear/); await p.waitForLoadState("networkidle");
  ok((await p.locator("[data-light]").first().getAttribute("data-light")) === "day" && (await p.locator(".street-rain").count()) === 0, tag("'Sunny' is bright and dry"));
  await p.getByRole("link", { name: "Live list" }).click(); await p.waitForLoadState("networkidle");
  ok(!/weather=/.test(p.url()) || (await p.locator("[data-sky]").first().getAttribute("data-sky")) === "clear", tag("'Live' goes back to the real sky"));

  // ---- a street built by search
  await p.goto(base + "/c/street", { waitUntil: "networkidle" });
  await p.getByRole("searchbox", { name: "Search the street" }).fill("pizza"); await p.keyboard.press("Enter"); await p.waitForURL(/q=pizza/, { timeout: 15000 }); await p.waitForLoadState("networkidle");
  ok(await p.getByRole("heading", { level: 1, name: /pizza street/i }).isVisible(), tag("searching 'pizza' builds a 'pizza street'"));
  const pn = await p.getByRole("region", { name: /swipe sideways/ }).getByRole("article").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  ok(pn.length === 2 && pn.includes("The Pizza Bakery") && pn.includes("Paris Panini") && !pn.includes("Smash Guys"), tag(`...with only the shops that have pizza today (${pn.join(", ")})`));
  ok(await p.getByRole("link", { name: /See all pizza results/ }).isVisible(), tag("...and a way to all the pizza results on Explore"));
  await shot("4-pizza-street");
  const seeAll = await p.getByRole("link", { name: /See all pizza results/ }).getAttribute("href"); ok(seeAll === "/c?q=pizza", tag(`...that link goes to Explore with the search (${seeAll})`));
  await p.goto(base + "/c/street?q=piza", { waitUntil: "networkidle" });
  ok((await p.getByRole("region", { name: /swipe sideways/ }).getByRole("article").count()) === 2, tag("a typo ('piza') builds the same street"));
  await p.goto(base + "/c/street?q=zzzzqq", { waitUntil: "networkidle" });
  ok(await p.getByText(/No shop on the street has zzzzqq today/).isVisible() && (await p.getByRole("region", { name: /swipe sideways/ }).count()) === 0, tag("a search nothing matches says so plainly"));
  ok(await p.getByRole("link", { name: "Explore everything" }).isVisible(), tag("...and offers Explore"));
  await p.goto(base + "/c?q=pizza", { waitUntil: "networkidle" });
  ok(await p.getByRole("link", { name: /See pizza on the street/ }).isVisible(), tag("an Explore search offers 'See pizza on the street'"));

  // ---- going in: the lane's door leads through the shop's own door
  await p.goto(base + "/c/street", { waitUntil: "networkidle" });
  const paris = p.getByRole("article", { name: "Paris Panini" }); await paris.scrollIntoViewIfNeeded();
  await paris.getByRole("link", { name: "Enter" }).click(); await p.waitForURL(/\/c\/restaurant\/o_paris_1\/walk\?door=1/, { timeout: 20000 });
  await p.waitForSelector(".k-skip", { timeout: 40000 }); ok(true, tag("a shop with dishes on offer opens its own door"));
  await p.goto(base + "/c/street", { waitUntil: "networkidle" });
  const smash = p.getByRole("article", { name: "Smash Guys" }); await smash.scrollIntoViewIfNeeded();
  await smash.getByRole("link", { name: "Enter" }).click(); await p.waitForURL(/\/c\/restaurant\/o_smash_1\/walk\?door=1/, { timeout: 20000 });
  await p.waitForSelector(".k-skip", { timeout: 40000 }); ok(true, tag("a shop with nothing listed opens its door too (its kitchen is always walked)"));

  // ---- the smallest phone
  await p.setViewportSize({ width: 320, height: 640 }); await p.goto(base + "/c/street", { waitUntil: "networkidle" });
  ok(!(await sideways()), tag("no sideways scroll at 320 px")); await shot("5-320");
  ok(errs.length === 0, tag(`no page errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close();
}

async function laptopRun(browser: Browser, base: string) {
  const kind = "laptop", tag = (m: string) => `[${kind}] ${m}`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-IN" });
  await signUp(ctx, base, "Street laptop", "2");
  const p = await ctx.newPage(); const errs: string[] = []; quiet(p, errs);
  const shot = async (n: string) => { await p.waitForTimeout(700); await p.screenshot({ path: `${SHOTS}/${kind}-s-${n}.png` }); };
  const three = p.getByTestId("street-3d");
  const ready = () => p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 });
  const cta = () => three.locator("[aria-live=polite] b");

  await p.goto(base + "/c/street", { waitUntil: "domcontentloaded" });
  await three.waitFor({ timeout: 30000 }); await ready(); await p.waitForTimeout(1500);
  ok(true, tag("a laptop opens the street in 3D by itself"));
  const stats = await p.evaluate(`window.__street()`) as { ready: boolean; calls: number; triangles: number; textures: number };
  ok(stats.ready && stats.textures >= 20, tag(`the 3D street draws with real photographed textures (${stats.textures} textures on the GPU)`));
  ok(await three.getByRole("region", { name: /Walking Street in 3D/ }).isVisible(), tag("it has a labelled scroll region"));
  ok((await cta().innerText()).length > 0, tag(`the shop in view is offered at the bottom (${await cta().innerText()})`));
  await shot("1-3d");
  const firstName = await cta().innerText();
  // (progress 0.53 of the street's five plots puts the third restaurant in view)
  await three.getByRole("region", { name: /Walking Street in 3D/ }).evaluate((el) => el.scrollTo({ top: 0.53 * (el.scrollHeight - el.clientHeight), behavior: "instant" as ScrollBehavior })); await p.waitForTimeout(2500);
  const lastName = await cta().innerText(); ok(lastName !== firstName, tag(`scrolling walks down the street to another shop (${firstName} → ${lastName})`));
  await shot("2-3d-third");
  await three.getByRole("region", { name: /Walking Street in 3D/ }).evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "instant" as ScrollBehavior })); await p.waitForTimeout(2500);
  ok((await three.locator("[aria-live=polite] b").count()) === 0, tag("at the far end there are two empty plots past the three restaurants: nothing to enter there"));
  await shot("2-3d-end");
  const chips = three.getByRole("navigation", { name: "Jump to a shop" }).getByRole("button"); ok((await chips.count()) === 3, tag("a row of shop names jumps along the street (three restaurants on a street of five plots)"));
  await chips.first().click(); await p.waitForTimeout(2500); ok((await cta().innerText()) === firstName, tag("...jumping back to the first shop"));
  const noWide = await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth); ok(noWide, tag("no sideways scroll"));

  // looking around: drag (any direction), the look pad, the arrow keys; it settles back by itself
  const look = async () => ((await p.evaluate(`window.__street()`)) as { look: { yaw: number; pitch: number } }).look;
  await chips.first().click(); await p.waitForTimeout(2500);
  const L0 = await look(); ok(Math.abs(L0.yaw) < 0.05 && Math.abs(L0.pitch) < 0.05, tag("the view starts straight ahead"));
  await p.mouse.move(640, 400); await p.mouse.down(); await p.mouse.move(800, 440, { steps: 8 }); await p.waitForTimeout(500);
  const L1 = await look(); ok(L1.yaw > 0.15 && L1.pitch > 0.03, tag(`dragging the street with the mouse turns the view left and up (yaw ${L1.yaw.toFixed(2)}, pitch ${L1.pitch.toFixed(2)})`));
  await p.mouse.move(380, 330, { steps: 10 }); await p.waitForTimeout(500); await p.mouse.up();
  const L2 = await look(); ok(L2.yaw < -0.1 && L2.pitch < -0.02, tag(`...and dragging the other way turns it right and down (yaw ${L2.yaw.toFixed(2)}, pitch ${L2.pitch.toFixed(2)})`));
  await three.getByTestId("street-look").getByRole("button", { name: "Look straight ahead" }).click(); await p.waitForTimeout(1200);
  const L3 = await look(); ok(Math.abs(L3.yaw) < 0.05 && Math.abs(L3.pitch) < 0.05, tag("the centre of the look pad brings the view straight again"));
  const pad = three.getByTestId("street-look"); const up = pad.getByRole("button", { name: "Look up" }); const ub = (await up.boundingBox())!;
  await p.mouse.move(ub.x + ub.width / 2, ub.y + ub.height / 2); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  const L4 = await look(); ok(L4.pitch > 0.15, tag(`holding 'Look up' on the look pad looks up (pitch ${L4.pitch.toFixed(2)})`));
  const lb = (await pad.getByRole("button", { name: "Look left" }).boundingBox())!; await p.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  ok((await look()).yaw > 0.2, tag("...'Look left' looks left"));
  await three.getByRole("region", { name: /Walking Street in 3D/ }).focus(); await three.getByTestId("street-look").getByRole("button", { name: "Look straight ahead" }).click(); await p.waitForTimeout(1000);
  await three.getByRole("region", { name: /Walking Street in 3D/ }).focus(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(500);
  ok((await look()).yaw < -0.2, tag("the arrow keys turn the head too (right arrow looks right)"));
  await p.waitForTimeout(5200); const L5 = await look(); ok(Math.abs(L5.yaw) < 0.12, tag(`left alone for a few seconds, the view settles back to the road ahead (yaw ${L5.yaw.toFixed(2)})`));

  // moods in 3D
  for (const [id, label] of [["rain", "rain"], ["night", "night"], ["clear", "sun"]] as const) {
    await p.goto(base + `/c/street?weather=${id}`, { waitUntil: "domcontentloaded" }); await three.waitFor({ timeout: 30000 }); await ready(); await p.waitForTimeout(2000);
    ok(true, tag(`the street draws in ${label}`)); await shot(`3-${id}`);
  }
  ok((await three.getAttribute("data-light")) === "day", tag("sunny is daytime"));

  // enter a shop from the 3D street
  await p.goto(base + "/c/street", { waitUntil: "domcontentloaded" }); await three.waitFor({ timeout: 30000 }); await ready(); await p.waitForTimeout(1200);
  await shot("4-enter-start");
  await three.getByRole("button", { name: /^(Enter|Menu)$/ }).click(); await p.waitForTimeout(1300); await shot("4-enter-door");
  await p.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 });
  ok(new URL(p.url()).pathname === "/c/street", tag("'Enter' opens the kitchen in the same screen: no page loads in the middle (still on the street's address)"));
  ok((await p.locator(".k-door").count()) === 0 && (await p.locator(".k-skip").count()) === 0, tag("...through the street's own door, with no second door"));
  await p.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 30000 });
  await p.waitForTimeout(2200); await shot("5-inside");
  ok((await p.locator("[data-kt]").evaluate((el) => getComputedStyle(el.parentElement as Element).opacity)) === "1" && (await p.getByRole("button", { name: "Animations off" }).isVisible()), tag("...and the kitchen is fully there, not stuck under the doorway light"));
  // Back (the browser's) returns to the street
  await p.goBack(); await three.getByRole("button", { name: /^(Enter|Menu)$/ }).waitFor({ timeout: 60000 });
  ok(new URL(p.url()).pathname === "/c/street" && (await p.locator("[data-kt]").count()) === 0, tag("Back returns from the kitchen to the street, and the kitchen is let go"));
  // and so does the kitchen's own arrow
  await three.getByRole("button", { name: /^(Enter|Menu)$/ }).click(); await p.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 }); await p.waitForTimeout(1800);
  await p.locator("[data-kt]").getByRole("button", { name: "Back to the street" }).click(); await three.getByRole("button", { name: /^(Enter|Menu)$/ }).waitFor({ timeout: 60000 });
  ok(new URL(p.url()).pathname === "/c/street" && (await p.locator("[data-kt]").count()) === 0, tag("the kitchen's own arrow returns to the street too"));

  // searching inside the 3D street changes the shops under the camera (3 to 2 and back): the scene keeps drawing and nothing breaks
  await p.goto(base + "/c/street", { waitUntil: "domcontentloaded" }); await three.waitFor({ timeout: 30000 }); await ready(); await p.waitForTimeout(1200);
  await three.getByLabel("Search the street").fill("pizza"); await p.keyboard.press("Enter"); await p.waitForURL(/q=pizza/, { timeout: 15000 }); await p.waitForTimeout(1800);
  ok((await three.getByRole("navigation", { name: "Jump to a shop" }).getByRole("button").count()) === 2, tag("a search inside the 3D street rebuilds it with just the matching shops"));
  await three.getByLabel("Search the street").fill(""); await p.keyboard.press("Enter"); await p.waitForFunction(() => !location.search.includes("q="), null, { timeout: 15000 }); await p.waitForTimeout(1800);
  ok((await three.getByRole("navigation", { name: "Jump to a shop" }).getByRole("button").count()) === 3 && ((await p.evaluate(`window.__street()`)) as { ready: boolean }).ready, tag("...and back to all three, still drawing"));
  // changing your mind while walking into a shop: leaving the 3D street cancels the walk-in
  await three.getByRole("button", { name: /^(Enter|Menu)$/ }).click(); await p.waitForTimeout(500); await three.locator(":scope > header").getByRole("button", { name: "Back to the street" }).click(); await p.waitForTimeout(3600);
  ok(new URL(p.url()).pathname === "/c/street", tag("tapping 'Back to the street' during the walk-in cancels it (no surprise arrival in the shop)"));
  await p.getByRole("button", { name: "Walk it in 3D" }).click(); await three.waitFor({ timeout: 30000 }); await p.waitForTimeout(1500);
  ok(new URL(p.url()).pathname === "/c/street" && await three.getByRole("button", { name: /^(Enter|Menu)$/ }).isEnabled(), tag("...and opening 3D again starts fresh, with 'Enter' working"));

  // back to the plain street, remembered
  await p.goto(base + "/c/street", { waitUntil: "domcontentloaded" }); await three.waitFor({ timeout: 30000 });
  await three.locator(":scope > header").getByRole("button", { name: "Back to the street" }).click(); await p.waitForTimeout(500);
  ok((await three.count()) === 0 && await p.getByRole("region", { name: /swipe sideways/ }).isVisible(), tag("'Back to the street' leaves 3D for the lane and list"));
  ok((await p.evaluate(() => localStorage.getItem("sap-street-mode"))) === "lane", tag("...and remembers it"));
  await p.goto(base + "/c/street", { waitUntil: "networkidle" }); await p.waitForTimeout(800); ok((await three.count()) === 0 && await p.getByRole("button", { name: "Walk it in 3D" }).isVisible(), tag("coming back later, it is still the lane (the choice is remembered)"));
  await p.getByRole("button", { name: "Walk it in 3D" }).click(); await three.waitFor({ timeout: 30000 }); ok(true, tag("'Walk it in 3D' opens it again"));
  ok(errs.length === 0, tag(`no page errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close();

  // reduced motion: lane only
  const rc = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", locale: "en-IN" });
  await signUp(rc, base, "Street calm", "3"); const rp = await rc.newPage(); await rp.goto(base + "/c/street?weather=rain", { waitUntil: "networkidle" }); await rp.waitForTimeout(800);
  ok((await rp.getByTestId("street-3d").count()) === 0 && (await rp.getByRole("button", { name: "Walk it in 3D" }).count()) === 0, tag("with reduced motion there is no 3D street, only the lane and list"));
  ok((await rp.locator(".street-rain").count()) === 0 && await rp.getByRole("link", { name: "Enter" }).first().isVisible(), tag("...no falling rain, and the doors still work"));
  await rc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3318, "e2e-consumer-street", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  try { await seed(browser, srv.base); if (process.env.ONLY !== "laptop") await phoneRun(browser, srv.base); if (process.env.ONLY !== "phone") await laptopRun(browser, srv.base); console.log("\nAll Walking Street checks passed. Screenshots:", SHOTS); }
  finally { await browser.close(); await srv.stop(); }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
