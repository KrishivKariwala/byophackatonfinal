/**
 * Phase 3 of the consumer side, in real Chrome (with the GPU on) on a production build: the walk-in. A restaurant with its own look and a signature dish on offer shows a
 * "Walk in" button; it leads through the restaurant's own door into its 3D kitchen, with today's dishes, their price and stock, and a sheet to reserve right there. The plain
 * menu is one tap away, remembered, and used by itself for restaurants without a look, with no dish on, and for people who ask for reduced motion.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-walk.ts        (BASE=http://localhost:3100 to use a running server)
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
    if (!r.ok) throw new Error(`seed ${title}: ${r.error}`);
  };
  await mk("Laura panini", "o_paris_1"); await mk("Mathieu panini", "o_paris_1", { diet: "Non-vegetarian", rescuePrice: 195 }); await mk("Filter coffee flask", "o_paris_1", { category: "Snacks", rescuePrice: 90, originalPrice: 180 });
  await mk("Filter coffee flask", "o_smash_1", { category: "Snacks" }); // an outlet with no signature dish on today
  await vc.close();
}

async function run(browser: Browser, base: string, kind: "phone" | "laptop") {
  const phone = kind === "phone";
  const vp = phone ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  const r = await ctx.request.post(base + "/api/auth/signup", { data: { name: `Walker ${kind}`, phone: `+91 7${String(Date.now()).slice(-8)}${phone ? "1" : "2"}`.slice(0, 16), otp: "123456", role: "customer" } }); if (!(await r.json()).ok) throw new Error("sign-up");
  const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
  const errs: string[] = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|WebGL|GPU stall|swiftshader/i.test(m.text())) errs.push(m.text()); });
  const tag = (m: string) => `[${kind}] ${m}`;
  const shot = async (n: string) => { await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${kind}-w-${n}.png` }); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);

  // ---- the way in
  await p.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "networkidle" });
  const walkIn = p.getByRole("link", { name: /Walk in/ });
  ok(await walkIn.isVisible(), tag("a restaurant with its own look and a signature dish on offer shows 'Walk in'"));
  const plainMenu = await p.getByRole("button", { name: /Laura panini/ }).count(); ok(plainMenu >= 1, tag("...above its ordinary menu, which is still all there"));
  await p.goto(base + "/c/restaurant/o_smash_1", { waitUntil: "networkidle" }); ok((await p.getByRole("link", { name: /Walk in/ }).count()) === 0, tag("an outlet with no signature dish on today has no 'Walk in'"));
  await p.goto(base + "/c/restaurant/o_1", { waitUntil: "networkidle" }); ok((await p.getByRole("link", { name: /Walk in/ }).count()) === 0, tag("a restaurant without its own look has no 'Walk in'"));
  for (const path of ["/c/restaurant/o_smash_1/walk", "/c/restaurant/o_1/walk"]) { await p.goto(base + path, { waitUntil: "networkidle" }); ok(/\/c\/restaurant\/o_(smash_1|1)$/.test(new URL(p.url()).pathname), tag(`${path} sends to the ordinary menu`)); }
  ok((await p.goto(base + "/c/restaurant/nope/walk"))?.status() === 404, tag("an unknown restaurant's walk is a 404"));

  // ---- through the door, into the kitchen
  await p.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "networkidle" });
  await p.evaluate(() => { try { localStorage.removeItem("sap-walk-anim"); } catch { /* ignore */ } });
  await p.getByRole("link", { name: /Walk in/ }).click(); await p.waitForURL(/\/walk\?door=1/, { timeout: 15000 });
  await p.waitForSelector(".k-skip", { timeout: 40000 }); ok(true, tag("'Walk in' leads to the restaurant's own door"));
  await shot("1-door");
  await p.click(".k-skip"); await p.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(3500);
  ok(true, tag("past the door, the 3D kitchen draws"));
  const tags = p.locator(".k-tag button"); const nTags = await tags.count(); ok(nTags === 5, tag(`the walk shows the restaurant's whole signature menu (${nTags} dishes)`));
  const notToday = await p.locator(".k-tag button").filter({ hasText: "Not on today" }).count(); ok(notToday === 3, tag(`the 3 signature dishes that are not on today are marked "Not on today"`));
  const labels = await tags.evaluateAll((els) => els.map((e) => (e.textContent ?? "").replace(/\s+/g, " ")));
  ok(labels.some((l) => /Laura/.test(l) && /₹150/.test(l) && /\d+ left/.test(l)) && labels.some((l) => /Mathieu/.test(l) && /₹195/.test(l) && /\d+ left/.test(l)), tag(`each dish carries its price and stock (${labels.join(" | ")})`));
  ok(!(await sideways()), tag("the walk fits the screen width"));
  await shot("2-walk");
  // a dish that is not on today: a plain notice, never someone else's dish
  await p.getByRole("navigation", { name: "Today's dishes" }).getByRole("button", { name: /Not on today/ }).first().click();
  const nd = p.getByRole("dialog"); await nd.waitFor({ timeout: 20000 }); ok(await nd.getByText(/not listed today/i).isVisible() && (await nd.getByRole("button", { name: /^Reserve/ }).count()) === 0, tag("a dish that is not on today opens a notice with nothing to reserve"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  // reach a dish by its dot, open it
  await p.getByRole("navigation", { name: "Today's dishes" }).getByRole("button", { name: "Laura panini" }).click();
  const dlg = p.getByRole("dialog"); await dlg.waitFor({ timeout: 20000 });
  ok(await dlg.getByRole("heading", { level: 2 }).first().innerText().then((x) => /Laura/.test(x)), tag("a dish opens a sheet with its details"));
  await p.waitForTimeout(500);
  ok(await dlg.evaluate((d) => d.getBoundingClientRect().right <= document.documentElement.clientWidth + 0.5 && d.getBoundingClientRect().bottom <= innerHeight + 0.5), tag("the sheet fits the screen and sits above the walk"));
  ok(await dlg.getByRole("button", { name: "Increase quantity" }).isVisible(), tag("it has the real reserve box"));
  await shot("3-sheet");
  await dlg.getByRole("button", { name: /^Reserve/ }).click(); await p.waitForURL(/\/c\/checkout\//, { timeout: 25000 });
  ok(true, tag("reserving inside the walk goes straight to checkout"));

  // ---- other live dishes, and the way back
  await p.goto(base + "/c/restaurant/o_paris_1/walk", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  const also = p.getByRole("button", { name: /Also today/ }); ok(await also.isVisible(), tag("dishes that are not signature dishes are offered under 'Also today'"));
  await also.click(); const ad = p.getByRole("dialog"); await ad.waitFor(); ok(await ad.getByText("Filter coffee flask").first().isVisible(), tag("...with the other live dish"));
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.getByRole("button", { name: "Animations off" }).click(); await p.waitForURL(/\/c\/restaurant\/o_paris_1$/, { timeout: 15000 });
  ok(await p.evaluate(() => localStorage.getItem("sap-walk-anim") === "off"), tag("'Animations off' goes to the plain menu and remembers it"));
  await p.waitForTimeout(1500); ok(/\/c\/restaurant\/o_paris_1$/.test(new URL(p.url()).pathname), tag("...and the menu stays (no pulling back into the walk)"));

  // ---- remembered: a customer who chose the walk is taken in by themselves, once per visit
  await p.evaluate(() => { try { localStorage.setItem("sap-walk-anim", "on"); sessionStorage.clear(); } catch { /* ignore */ } });
  await p.goto(base + "/c/restaurant/o_paris_1", { waitUntil: "domcontentloaded" });
  await p.waitForURL(/\/walk\?door=1/, { timeout: 20000 }); ok(true, tag("someone who chose the walk is taken in by themselves"));
  await p.goBack(); await p.waitForURL(/\/c\/restaurant\/o_paris_1$/, { timeout: 15000 }); await p.waitForTimeout(1500);
  ok(/\/c\/restaurant\/o_paris_1$/.test(new URL(p.url()).pathname), tag("Back from the walk stays on the menu (it only auto-opens once per visit)"));
  ok(errs.length === 0, tag(`no page errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close();

  // ---- reduced motion: the plain menu
  const rc = await browser.newContext({ viewport: vp, reducedMotion: "reduce", isMobile: phone, hasTouch: phone, locale: "en-IN" });
  await rc.request.post(base + "/api/auth/demo", { data: { userId: "u_priya" } });
  const rp = await rc.newPage(); await rp.goto(base + "/c/restaurant/o_paris_1/walk?door=1", { waitUntil: "domcontentloaded" });
  await rp.waitForURL(/\/c\/restaurant\/o_paris_1$/, { timeout: 20000 }); ok(true, tag("with reduced motion the walk gives way to the plain menu"));
  await rc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3317, "e2e-consumer-walk", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  try { await seed(browser, srv.base); await run(browser, srv.base, "phone"); await run(browser, srv.base, "laptop"); console.log("\nAll consumer walk-in checks passed. Screenshots:", SHOTS); }
  finally { await browser.close(); await srv.stop(); }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
