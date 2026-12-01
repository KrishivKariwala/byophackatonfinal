/**
 * Phase 6 of the consumer side, in real Chrome on a production build, phone and laptop: the moment after a pickup ("You saved N meals", once, with a share and a picture)
 * and the rescue passport (a stamp per restaurant, a gentle streak, places to stamp next, the neighbourhood's month), kind to someone with nothing collected yet.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-passport.ts        (BASE=http://localhost:3100 to use a running server)
 */
import fs from "node:fs";
import { chromium, type Browser, type BrowserContext } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-consumer-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const iso = (t: number) => new Date(t).toISOString();
let clockMin = 0;

async function run(browser: Browser, base: string, kind: "phone" | "laptop") {
  const phone = kind === "phone", tag = (m: string) => `[${kind}] ${m}`, uniq = `${kind}${String(Date.now()).slice(-5)}`;
  const vc = await browser.newContext(); await vc.request.post(base + "/api/auth/demo", { data: { userId: "u_paris" } });
  const setClock = async (m: number) => { const r = await (await vc.request.post(base + "/api/demo", { data: { action: "clock", minutes: m } })).json(); if (!r.ok) throw new Error("clock: " + r.error); clockMin = m; };
  await setClock(0);
  const mk = async (title: string, outletId: string) => {
    const t0 = Date.now() + clockMin * 60_000;
    const r = await (await vc.request.post(base + "/api/vendor/listings", { data: { title, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 1, outletId, preparedAt: iso(t0 - 600_000), windowStart: iso(t0 + 5 * 60_000), windowEnd: iso(t0 + 4 * 3_600_000), safeUntil: iso(t0 + 6 * 3_600_000), safetyDeclaration: true } })).json();
    if (!r.ok) throw new Error(`seed ${title}: ${r.error}`); return r.data?.id ?? r.data?.listing?.id ?? r.id;
  };
  const reserveAndPay = async (ctx: BrowserContext, listingId: string) => {
    const h = await (await ctx.request.post(base + "/api/reservations", { data: { listingId, qty: 1, method: "online" } })).json(); if (!h.ok) throw new Error("reserve: " + h.error);
    const pay = await (await ctx.request.post(base + `/api/checkout/${h.data.holdId}/demo-pay`, { data: { outcome: "success" } })).json(); if (!pay.ok) throw new Error("pay: " + pay.error);
    return JSON.stringify(pay.data).match(/"(?:reservationId|id)":"([\w-]+)"/)![1];
  };
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN", acceptDownloads: true });
  await ctx.request.post(base + "/api/auth/signup", { data: { name: `Passport ${kind}`, phone: `+91 7${String(Date.now()).slice(-8)}${phone ? "7" : "8"}`.slice(0, 16), password: "Test-pass-2026", mode: "register", role: "customer" } });
  const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
  const errs: string[] = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/i.test(m.text())) errs.push(m.text()); });
  const shot = async (n: string) => { await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${kind}-p-${n}.png` }); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);

  // ---- someone with nothing collected yet
  await p.goto(base + "/c/passport", { waitUntil: "networkidle" });
  ok(await p.getByRole("heading", { level: 1, name: "Rescue passport" }).isVisible() && await p.getByText(/No stamps yet/).isVisible(), tag("with nothing collected, the passport says so kindly"));
  ok(await p.getByText("Rescue a meal to start a streak").isVisible(), tag("...and invites a streak without any pressure"));
  ok(await p.getByRole("heading", { name: "Places to stamp next" }).isVisible(), tag("...with places that have food on, to stamp first"));
  await shot("0-empty");

  // ---- two pickups at two restaurants
  const a = await mk(`Stamp pizza ${uniq}`, "o_pita_2"), b = await mk(`Stamp panini ${uniq}`, "o_paris_1");
  const aId = await reserveAndPay(ctx, a), bId = await reserveAndPay(ctx, b);
  await setClock(15);
  for (const id of [aId, bId]) {
    await p.goto(base + `/c/orders/${id}`, { waitUntil: "networkidle" });
    const code = (await p.locator("main").innerText()).match(/\n(\d{4})\n/)?.[1]; if (!code) throw new Error("no code");
    const ho = await (await vc.request.post(base + "/api/vendor/handover", { data: { code } })).json(); if (!ho.ok) throw new Error("handover: " + ho.error);
  }

  // ---- the moment
  await p.goto(base + `/c/orders/${aId}`, { waitUntil: "networkidle" });
  const moment = p.getByRole("region", { name: "You saved 1 meal" }); await moment.waitFor({ timeout: 15000 });
  ok(true, tag("after a pickup the order says 'You saved 1 meal'"));
  ok(await moment.getByText(/The Pizza Bakery/).isVisible() && await moment.getByText(/0\.4 kg of food kept out of the bin/).isVisible() && await moment.getByText(/2 meals rescued so far/).isVisible(), tag("...with where, how much food it kept out of the bin, and the running total"));
  ok((await p.locator(".rescued-bit").count()) > 0, tag("the first time, there is a little confetti"));
  await shot("1-moment");
  await p.goto(base + `/c/orders/${aId}`, { waitUntil: "networkidle" }); await p.waitForTimeout(500);
  ok((await p.locator(".rescued-bit").count()) === 0 && await p.getByRole("region", { name: "You saved 1 meal" }).isVisible(), tag("coming back, it stays but the confetti does not repeat"));
  const [png] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Save card as picture" }).click()]);
  const bytes = fs.readFileSync((await png.path())!); ok(bytes.length > 8000 && bytes.subarray(1, 4).toString() === "PNG", tag(`'Save card as picture' downloads the share card (${bytes.length} bytes)`));
  await p.evaluate(`window.__shared = null; Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { window.__shared = d; return Promise.resolve(); } })`);
  await p.getByRole("button", { name: "Share", exact: true }).click(); await p.waitForTimeout(300);
  const shared = await p.evaluate(`window.__shared`) as { text: string; url: string } | null;
  ok(!!shared && shared.text.includes("rescued a meal from The Pizza Bakery") && new URL(shared.url).pathname === "/", tag("'Share' hands the phone's share sheet a line about the rescue and a link to the app"));
  ok(!(await sideways()), tag("the order page fits the screen"));

  // ---- the passport
  await p.getByRole("link", { name: "See my rescue passport" }).click(); await p.waitForURL(/\/c\/passport$/);
  ok(await p.getByText("2 meals rescued").first().isVisible() && await p.getByText("2 places stamped").isVisible(), tag("the passport counts 2 meals and 2 places stamped"));
  const stamps = p.getByRole("region", { name: "Your stamps" }).getByRole("link"); ok((await stamps.count()) === 2, tag("one stamp per restaurant"));
  const names = await stamps.evaluateAll((els) => els.map((e) => e.textContent ?? ""));
  ok(names.some((n) => /Paris Panini/.test(n) && /1 rescue/.test(n)) && names.some((n) => /The Pizza Bakery/.test(n) && /1 rescue/.test(n)), tag(`...each with its restaurant and count (${names.map((n) => n.slice(0, 24)).join(" | ")})`));
  ok(await p.getByRole("heading", { name: "1 week in a row" }).isVisible() && await p.getByText(/You have rescued this week already/).isVisible() && await p.getByText(/A missed week never takes anything away/).isVisible(), tag("the streak is gentle: it counts up and a missed week takes nothing away"));
  ok(await p.getByRole("heading", { name: /this month/ }).isVisible() && await p.getByText(/Neighbours in .* are rescuing food too|rescued \d+ meals in the last 30 days/).isVisible(), tag("the neighbourhood's month shows numbers only when enough other people took part, else a gentle line"));
  ok(!(await sideways()), tag("the passport fits the screen")); await shot("2-passport");
  await p.goto(base + "/c/you", { waitUntil: "networkidle" }); ok(await p.getByRole("link", { name: /Rescue passport/ }).isVisible(), tag("You has a way to the passport"));

  // ---- reduced motion: no confetti, still the moment
  const state = await ctx.storageState();
  const rc = await browser.newContext({ storageState: state, viewport: { width: 390, height: 844 }, reducedMotion: "reduce", locale: "en-IN" });
  const rp = await rc.newPage(); await rp.goto(base + `/c/orders/${bId}`, { waitUntil: "networkidle" });
  ok(await rp.getByRole("region", { name: "You saved 1 meal" }).isVisible() && (await rp.locator(".rescued-bit").first().evaluate((e) => getComputedStyle(e).display).catch(() => "none")) === "none", tag("with reduced motion the moment is there but nothing moves"));
  await rc.close();
  await setClock(0);
  ok(errs.length === 0, tag(`no page errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close(); await vc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3322, "e2e-consumer-passport", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  try { await run(browser, srv.base, "phone"); await run(browser, srv.base, "laptop"); console.log("\nAll rescued-moment and passport checks passed. Screenshots:", SHOTS); }
  finally {
    // however the run ended, put the demo clock back (it is shared by everyone using the same server)
    try { const v = await browser.newContext(); await v.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } }); await v.request.post(srv.base + "/api/demo", { data: { action: "clock", minutes: 0 } }); await v.close(); } catch { /* the server is already gone */ }
    await browser.close(); await srv.stop();
  }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
