/**
 * Phase 5 of the consumer side, in real Chrome on a production build, phone and laptop: reserving and coming back (Reserve my usual, Order again), the pickup pass at the
 * counter (full-screen "I'm here", calendar reminder, picture to keep, near-the-shop nudge), a kind message after a no-show, alerts (wishes, price waits, places you follow),
 * sharing a deal and English voice search.
 * Usage: npm run build && npx tsx scripts/e2e-consumer-orders.ts        (BASE=http://localhost:3100 to use a running server)
 */
import fs from "node:fs";
import { chromium, type Browser, type BrowserContext } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const SHOTS = process.env.SHOTS || "/tmp/sap-consumer-shots"; fs.mkdirSync(SHOTS, { recursive: true });
const iso = (t: number) => new Date(t).toISOString();
let clockMin = 0; // where the demo clock stands (minutes ahead of the real one)

async function run(browser: Browser, base: string, kind: "phone" | "laptop") {
  const phone = kind === "phone", tag = (m: string) => `[${kind}] ${m}`, uniq = `${kind}${String(Date.now()).slice(-5)}`;
  const vc = await browser.newContext(); await vc.request.post(base + "/api/auth/demo", { data: { userId: "u_paris" } });
  const setClock = async (m: number) => { const r = await (await vc.request.post(base + "/api/demo", { data: { action: "clock", minutes: m } })).json(); if (!r.ok) throw new Error("clock: " + r.error); clockMin = m; };
  await setClock(0);
  const mk = async (title: string, o: Record<string, unknown> = {}) => {
    const t0 = Date.now() + clockMin * 60_000;
    const r = await (await vc.request.post(base + "/api/vendor/listings", { data: { title, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 6, outletId: "o_pita_2", preparedAt: iso(t0 - 600_000), windowStart: iso(t0 + 5 * 60_000), windowEnd: iso(t0 + 4 * 3_600_000), safeUntil: iso(t0 + 6 * 3_600_000), safetyDeclaration: true, ...o } })).json();
    if (!r.ok) throw new Error(`seed ${title}: ${r.error}`); return r.data?.id ?? r.data?.listing?.id ?? r.id;
  };
  const reserveAndPay = async (ctx: BrowserContext, listingId: string) => {
    const h = await (await ctx.request.post(base + "/api/reservations", { data: { listingId, qty: 1, method: "online" } })).json(); if (!h.ok) throw new Error("reserve: " + h.error);
    const pay = await (await ctx.request.post(base + `/api/checkout/${h.data.holdId}/demo-pay`, { data: { outcome: "success" } })).json(); if (!pay.ok) throw new Error("pay: " + pay.error);
    const id = JSON.stringify(pay.data).match(/"(?:reservationId|id)":"([\w-]+)"/)?.[1]; if (!id) throw new Error("no reservation id in " + JSON.stringify(pay.data).slice(0, 200)); return id;
  };

  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN", acceptDownloads: true });
  await ctx.request.post(base + "/api/auth/signup", { data: { name: `Orders ${kind}`, phone: `+91 7${String(Date.now()).slice(-8)}${phone ? "5" : "6"}`.slice(0, 16), password: "Test-pass-2026", mode: "register", role: "customer" } });
  await ctx.addInitScript(`
    // a fake microphone: "ok" hears "Margherita pizza.", "denied" is blocked
    window.__speech = { mode: "ok" };
    window.webkitSpeechRecognition = function () { this.onresult = null; this.onend = null; this.onerror = null; this.lang = ""; this.interimResults = false; this.maxAlternatives = 1; };
    window.webkitSpeechRecognition.prototype.start = function () { var self = this; setTimeout(function () { if (window.__speech.mode === "ok") { if (self.onresult) self.onresult({ results: [[{ transcript: "Margherita pizza." }]] }); } else if (self.onerror) self.onerror({ error: "not-allowed" }); if (self.onend) self.onend(); }, 80); };
    window.webkitSpeechRecognition.prototype.stop = function () { if (this.onend) this.onend(); };
    window.webkitSpeechRecognition.prototype.abort = function () {};
    window.SpeechRecognition = window.webkitSpeechRecognition; // (Chrome has the unprefixed one, which the app prefers)
  `);
  const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
  const errs: string[] = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|WebGL|GPU stall|swiftshader/i.test(m.text())) errs.push(m.text()); });
  const shot = async (n: string) => { await p.waitForTimeout(500); await p.screenshot({ path: `${SHOTS}/${kind}-o-${n}.png` }); };
  const sideways = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth || innerWidth > document.documentElement.clientWidth);

  // ---- history: collect one dish (the customer's "usual"), keep one pass open for the counter tests
  const usualTitle = `Reorder pizza ${uniq}`, passTitle = `Counter bowl ${uniq}`;
  const a = await mk(usualTitle, { qty: 1 }), c = await mk(passTitle, { qty: 3 });
  const d = await mk(`Donated bowl ${uniq}`, { qty: 2, donateRest: true });
  await reserveAndPay(ctx, a); const passId = await reserveAndPay(ctx, c); const dId = await reserveAndPay(ctx, d);
  await setClock(15); // the pickup windows are open now
  await p.goto(base + "/c/orders", { waitUntil: "networkidle" });
  const aRow = p.getByRole("link").filter({ hasText: usualTitle }).first(); const aHref = await aRow.getAttribute("href");
  await p.goto(base + aHref!, { waitUntil: "networkidle" });
  const code = (await p.locator("main").innerText()).match(/\n(\d{4})\n/)?.[1]; if (!code) throw new Error("no code on the pass");
  const ho = await (await vc.request.post(base + "/api/vendor/handover", { data: { code } })).json(); if (!ho.ok) throw new Error("handover: " + ho.error);
  await mk(usualTitle, { qty: 6, windowStart: iso(Date.now() + clockMin * 60_000 + 5 * 60_000) }); // today's listing of the same dish

  // ---- Reserve my usual
  await p.goto(base + "/c", { waitUntil: "networkidle" });
  const usual = p.getByRole("region", { name: "Your usual" }); await usual.waitFor({ timeout: 15000 });
  ok(await usual.getByText(usualTitle).isVisible(), tag("Explore opens with 'Your usual': the dish collected before, on again today"));
  ok(await usual.getByRole("button", { name: "Reserve my usual" }).isVisible(), tag("...with a one-tap reserve"));
  const ub = await usual.getByRole("button", { name: "Reserve my usual" }).boundingBox(); ok(!!ub && ub.height >= 43.5, tag("...a thumb-sized one"));
  await shot("1-usual");
  await usual.getByRole("button", { name: "Reserve my usual" }).click(); await p.waitForURL(/\/c\/checkout\//, { timeout: 20000 });
  ok(true, tag("one tap reserves and goes straight to checkout"));
  await setClock(clockMin + 6); // the unpaid hold lapses (a customer may hold three places at once)
  await p.goto(base + "/c?q=pizza", { waitUntil: "networkidle" }); ok((await p.getByRole("region", { name: "Your usual" }).count()) === 0, tag("while searching, 'Your usual' stays out of the way"));

  // ---- Order again
  await p.goto(base + "/c/orders", { waitUntil: "networkidle" });
  const again = p.getByRole("button", { name: /Order again/ }); ok(await again.first().isVisible(), tag("a collected order on the Orders page has 'Order again · price'"));
  ok(!(await sideways()), tag("the Orders page fits the screen")); await shot("2-orders");
  await again.first().click(); await p.waitForURL(/\/c\/checkout\//, { timeout: 20000 }); ok(true, tag("'Order again' reserves today's listing of the same dish"));

  // ---- the pass at the counter
  await p.goto(base + `/c/orders/${passId}`, { waitUntil: "networkidle" });
  const here = p.getByRole("button", { name: /I'm here/ }); ok(await here.isVisible(), tag("an open pass has 'I'm here: show my pass'"));
  await shot("3-pass");
  await here.click(); const dlg = p.getByRole("dialog", { name: /Pickup pass for/ }); await dlg.waitFor();
  ok(await dlg.getByRole("img").isVisible() && /\d{4}/.test(await dlg.innerText()), tag("it opens the pass full screen: a big QR code and the code"));
  const dbox = await dlg.boundingBox(); ok(!!dbox && dbox.width >= (phone ? 389 : 1279), tag("...covering the whole screen"));
  await shot("4-pass-full");
  await p.keyboard.press("Escape"); await dlg.waitFor({ state: "detached" });
  ok(await p.evaluate(() => /I'm here/.test(document.activeElement?.textContent ?? "")), tag("Escape closes it and puts focus back on the button"));
  const [ics] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Remind me" }).click()]);
  const icsText = fs.readFileSync((await ics.path())!, "utf8");
  ok(/^pickup-SAP-\d+\.ics$/.test(ics.suggestedFilename()) && icsText.includes("BEGIN:VEVENT") && icsText.includes(code.length === 4 ? "Pickup code" : "") && icsText.includes("TRIGGER;RELATED=END:-PT20M"), tag(`'Remind me' downloads a calendar event (${ics.suggestedFilename()}) that alerts 20 minutes before pickup closes`));
  const [png] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Save as picture" }).click()]);
  const pngBytes = fs.readFileSync((await png.path())!); ok(pngBytes.length > 4000 && pngBytes.subarray(1, 4).toString() === "PNG", tag(`'Save as picture' downloads the pass as an image (${pngBytes.length} bytes)`));
  // near the shop: only when the phone has ALREADY allowed location, and only while pickup is open
  const dir = await p.getByRole("link", { name: /directions/i }).first().getAttribute("href"); const destText = new URL(dir!).searchParams.get("destination")!; const dest = [12.9372, 77.6225]; // (the Koramangala outlet o_pita_2: its spot is not confirmed on a map, so Maps is given its name and address in words, not a guessed point)
  ok(/Koramangala/.test(destText) && !/^[\d.]+,[\d.]+$/.test(destText), tag(`directions go by name and address, not guessed coordinates (${destText.slice(0, 50)})`));
  ok((await p.getByText(/You're at/).count()) === 0, tag("with no location allowed, there is no 'you're here' nudge (and nothing asked)"));
  await ctx.grantPermissions(["geolocation"], { origin: base });
  await ctx.setGeolocation({ latitude: 12.2, longitude: 77.0 }); await p.goto(base + `/c/orders/${passId}`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  ok((await p.getByText(/You're at/).count()) === 0, tag("allowed but far away: no nudge"));
  await ctx.setGeolocation({ latitude: dest[0], longitude: dest[1] }); await p.goto(base + `/c/orders/${passId}`, { waitUntil: "networkidle" });
  await p.getByText(/You're at/).waitFor({ timeout: 12000 }); ok(true, tag("allowed and at the shop: the pass offers itself"));
  await shot("5-near");
  ok(!(await sideways()), tag("the pass page fits the screen"));

  // ---- alerts: a price wait from a dish, a search wish, a typed wish
  await p.goto(base + "/c/restaurant/o_pita_2", { waitUntil: "networkidle" });
  await p.locator("button[aria-haspopup=dialog]").filter({ hasText: usualTitle }).first().click();
  const sheet = p.getByRole("dialog"); await sheet.waitFor();
  await sheet.getByRole("button", { name: "Tell me when the price drops" }).click();
  await sheet.getByLabel(/Tell me when it is this price or less/).fill("120"); await sheet.getByRole("button", { name: "Save", exact: true }).click();
  ok(await sheet.getByText(/Saved\. You will see it in Alerts/).isVisible(), tag("a dish sheet can wait for a price: 'Tell me when it is ₹120 or less'"));
  await sheet.getByRole("button", { name: /Share/ }).first().waitFor();
  // sharing: the phone's own sheet when there is one, else the link is copied
  await p.evaluate(`window.__shared = null; Object.defineProperty(navigator, "share", { configurable: true, value: function (d) { window.__shared = d; return Promise.resolve(); } })`);
  await sheet.getByRole("button", { name: "Share", exact: true }).click(); await p.waitForTimeout(300);
  const shared = await p.evaluate(() => (window as unknown as { __shared: { url: string; title: string; text: string } | null }).__shared);
  ok(!!shared && /\/c\/listing\/[\w-]+$/.test(shared.url) && shared.text.includes("SAVE A PLATE") && shared.title === usualTitle, tag("Share hands the phone's share sheet a link that opens the dish"));
  await p.evaluate(`Object.defineProperty(navigator, "share", { configurable: true, value: undefined })`);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await sheet.getByRole("button", { name: "Share", exact: true }).click(); await sheet.getByText("Link copied").waitFor({ timeout: 5000 });
  ok(/\/c\/listing\/[\w-]+$/.test(await p.evaluate(() => navigator.clipboard.readText())), tag("with no share sheet, the link is copied"));
  await p.keyboard.press("Escape");

  await p.goto(base + "/c?q=pizza", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Alert me about this" }).click(); ok(await p.getByText(/Saved on this phone/).isVisible(), tag("a search can be kept as an alert with one tap"));
  await p.goto(base + "/c", { waitUntil: "networkidle" });
  const chip = p.getByRole("link", { name: /Alerts on now: \d+/ }); await chip.waitFor({ timeout: 15000 }); ok(true, tag("Explore shows 'Alerts on now' when something being waited for is on"));
  await chip.click(); await p.waitForURL(/\/c\/alerts$/);
  ok(await p.getByRole("heading", { level: 1, name: "Alerts" }).isVisible(), tag("the Alerts page opens"));
  await p.getByText(/pizza/i).first().waitFor();
  ok(await p.getByText(/Reorder pizza.*or less|₹120 or less/).first().isVisible() || await p.getByText(/at ₹120/).first().isVisible(), tag("the price wait is listed with where it stands"));
  await p.getByText(/on now/).first().waitFor({ timeout: 15000 });
  ok(await p.getByText(/on now/).first().isVisible(), tag("the search wish says how many dishes are on now"));
  await shot("6-alerts");
  await p.getByLabel("What are you waiting for?").fill("biryani"); await p.getByLabel(/Under ₹/).fill("200"); await p.getByLabel("Veg only").check();
  await p.getByRole("button", { name: "Save wish" }).click(); await p.getByText("Saved on this phone.").waitFor();
  ok(await p.getByText(/biryani · under ₹200 · Veg only/).isVisible(), tag("a wish can be typed in: 'biryani under ₹200, veg only'"));
  const before = await p.getByRole("button", { name: /Remove alert/ }).count();
  await p.getByRole("button", { name: /Remove alert: biryani/ }).click(); await p.waitForTimeout(500);
  ok((await p.getByRole("button", { name: /Remove alert/ }).count()) === before - 1, tag("a wish can be removed"));
  ok(!(await sideways()), tag("the Alerts page fits the screen"));
  await p.goto(base + "/c/you", { waitUntil: "networkidle" }); ok(await p.getByRole("link", { name: /Alerts/ }).isVisible(), tag("You has a way to Alerts"));

  // ---- voice search (a fake microphone stands in for the real one)
  await p.goto(base + "/c", { waitUntil: "networkidle" });
  const mic = p.getByRole("button", { name: "Search by voice" }); ok(await mic.isVisible(), tag("where the browser can listen, search has a microphone button"));
  await mic.click(); await p.waitForURL(/q=Margherita/, { timeout: 10000 });
  ok((await p.getByRole("combobox", { name: /Search dishes/ }).inputValue()) === "Margherita pizza", tag("what it hears is searched ('Margherita pizza')"));
  await p.goto(base + "/c", { waitUntil: "networkidle" }); await p.evaluate(`window.__speech.mode = "denied"`);
  await p.getByRole("button", { name: "Search by voice" }).click(); await p.getByText(/The microphone is blocked/).waitFor({ timeout: 5000 });
  ok(true, tag("a blocked microphone gets a plain explanation, and typing still works"));
  ok(!(await sideways()), tag("Explore fits the screen"));

  // ---- a kind message after a no-show (the demo clock moves past the end of pickup)
  await setClock(clockMin + 4 * 60 + 40);
  await p.goto(base + `/c/orders/${passId}`, { waitUntil: "networkidle" });
  ok(await p.getByText(/This one wasn't collected in time\. It happens\. Next time, tap/).isVisible(), tag("a no-show is met with a kind message and a way to not miss next time"));
  await shot("7-noshow");
  await p.goto(base + `/c/orders/${dId}`, { waitUntil: "networkidle" });
  ok(await p.getByText(/passes leftover food to a charity partner/).isVisible(), tag("when the restaurant donates leftovers, the message says the food should still reach someone"));
  await setClock(0);
  ok(errs.length === 0, tag(`no page errors${errs.length ? ": " + errs[0] : ""}`));
  await ctx.close(); await vc.close();
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3320, "e2e-consumer-orders", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  try { await run(browser, srv.base, "phone"); await run(browser, srv.base, "laptop"); console.log("\nAll consumer ordering, pass and alerts checks passed. Screenshots:", SHOTS); }
  finally {
    // however the run ended, put the demo clock back (it is shared by everyone using the same server)
    try { const v = await browser.newContext(); await v.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } }); await v.request.post(srv.base + "/api/demo", { data: { action: "clock", minutes: 0 } }); await v.close(); } catch { /* the server is already gone */ }
    await browser.close(); await srv.stop();
  }
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
