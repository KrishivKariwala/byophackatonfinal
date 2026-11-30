/**
 * Two people at once: a customer has EVERY customer screen open and never reloads them, while the restaurant owner (another browser) lists a dish, changes it, and cancels it.
 * Each screen must show the change by itself. Screens: Explore (restaurants and its top five), the Dishes view, a search, the restaurant page, the walk-in kitchen, the 3D street (its
 * shop card), and the kitchen entered from the street. Local: starts its own server. Live: BASE=https://... (it lists a real demo dish, then cancels it; never moves the demo clock).
 * Usage: npm run build && npx tsx scripts/e2e-customer-live.ts
 */
import { chromium, type Page } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const OUTLET = process.env.OUTLET || "o_paris_1";
const TITLE = "Laura panini"; // a signature dish of Paris Panini, so the walk-in kitchen knows it
const results: { ok: boolean; name: string; note: string }[] = [];
const iso = (ms: number) => new Date(ms).toISOString();

async function main() {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3491, "customer-live", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const base = srv.base;
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const ctx = async (id: string, vp = { width: 1280, height: 900 }) => { const c = await browser.newContext({ viewport: vp, locale: "en-IN" }); const r = await (await c.request.post(base + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in " + id); return c; };
  try {
    const oc = await ctx("u_paris"), cc = await ctx("u_priya");
    // find the Paris outlet's restaurant page address from Explore
    const probe = await cc.newPage(); await probe.goto(base + "/c", { waitUntil: "networkidle" });
    const restHref = await probe.getByTestId("featured").locator('a[href^="/c/restaurant/"]').first().getAttribute("href"); if (!restHref) throw new Error("no restaurant link"); await probe.close();

    type Surface = { name: string; url: string; setup?: (p: Page) => Promise<void>; shows: (p: Page) => Promise<boolean>; gone: (p: Page) => Promise<boolean> };
    const text = async (p: Page, sel = "body") => (await p.locator(sel).innerText()).replace(/\s+/g, " ");
    const surfaces: Surface[] = [
      { name: "Explore: the Paris Panini card in the top five says it has a dish", url: "/c", shows: async (p) => /Paris Panini[^]*?(1 dish|up to)/i.test(await text(p, '[data-testid="featured"] li >> nth=0')) && !/Nothing listed/.test(await text(p, '[data-testid="featured"] li >> nth=0')), gone: async (p) => /Nothing listed/.test(await text(p, '[data-testid="featured"] li >> nth=0')) },
      { name: "Explore: the Dishes view lists the dish", url: "/c?view=dishes", shows: async (p) => (await p.locator('a[href^="/c/listing/"]').filter({ hasText: TITLE }).count()) > 0, gone: async (p) => (await p.locator('a[href^="/c/listing/"]').filter({ hasText: TITLE }).count()) === 0 },
      { name: "a search for the dish finds it", url: "/c?q=laura", shows: async (p) => (await p.locator('a[href^="/c/listing/"]').filter({ hasText: TITLE }).count()) > 0, gone: async (p) => (await p.locator('a[href^="/c/listing/"]').filter({ hasText: TITLE }).count()) === 0 },
      { name: "the restaurant page lists the dish on its menu (its header says how many dishes and units)", url: restHref, shows: async (p) => /\d+ left in all/.test(await text(p, "main")) && (await p.locator("main").getByText(TITLE).count()) > 0, gone: async (p) => !/\d+ left in all/.test(await text(p, "main")) },
      { name: "the walk-in kitchen shows the dish with its price", url: restHref + "/walk", setup: async (p) => { const skip = p.locator(".k-skip"); if (await skip.count()) await skip.click().catch(() => undefined); await p.waitForTimeout(3500); }, shows: async (p) => /Laura panini[^]{0,20}₹\s?\d+/.test(await text(p)), gone: async (p) => !/Laura panini[^]{0,20}₹\s?\d+/.test(await text(p)) },
      { name: "the 3D street: Paris Panini's shop card says it has a dish", url: "/c/street?weather=dusk", setup: async (p) => { await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(3000); }, shows: async (p) => !/Nothing listed|कुछ लिस्ट नहीं/.test(await text(p, '[data-testid="street-3d"]')) && /1 dish|dishes|up to/i.test(await text(p, '[data-testid="street-3d"]')), gone: async (p) => /Nothing listed/.test(await text(p, '[data-testid="street-3d"]')) },
    ];
    const pages: Page[] = [];
    for (const s of surfaces) { const p = await (await ctx("u_priya")).newPage(); await p.bringToFront(); await p.goto(base + s.url, { waitUntil: "domcontentloaded" }); await p.waitForLoadState("networkidle").catch(() => undefined); if (s.setup) await s.setup(p); await p.waitForTimeout(1200); pages.push(p); }
    // the kitchen entered from the street (its data is fetched ahead of time, then cached), in its own page
    const kp = await (await ctx("u_priya")).newPage(); await kp.bringToFront(); await kp.goto(base + "/c/street?weather=dusk", { waitUntil: "domcontentloaded" }); await kp.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 }); await kp.waitForTimeout(4000);
    await kp.getByTestId("street-3d").getByRole("button", { name: /^(Enter|Menu)$/ }).click(); await kp.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 }); await kp.waitForTimeout(2500);
    const kitchenShows = async () => /Laura panini[^]{0,20}₹\s?\d+/.test(await text(kp));
    const base0 = await Promise.all(surfaces.map(async (s, i) => ({ s, was: await s.shows(pages[i]).catch(() => false) })));
    console.log("before the vendor lists anything, no screen should show the dish:", base0.map((b) => b.was ? "SHOWS" : "ok").join(" "), "| kitchen from street:", (await kitchenShows()) ? "SHOWS" : "ok");

    // ---- the vendor lists the dish
    const now = Date.now();
    const mk = await (await oc.request.post(base + "/api/vendor/listings", { data: { title: TITLE, category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 6, outletId: OUTLET, preparedAt: iso(now - 600_000), windowStart: iso(now + 4 * 60_000), windowEnd: iso(now + 100 * 60_000), safeUntil: iso(now + 6 * 3600_000), safetyDeclaration: true } })).json();
    if (!mk.ok) throw new Error("listing failed: " + mk.error); const t0 = Date.now();
    const watch = async (check: () => Promise<boolean>, ms = 30000) => { const s = Date.now(); while (Date.now() - s < ms) { if (await check().catch(() => false)) return (Date.now() - s) / 1000; await new Promise((r) => setTimeout(r, 200)); } return -1; };
    const checks: { name: string; shows: () => Promise<boolean>; gone: () => Promise<boolean> }[] = [
      ...surfaces.map((s, i) => ({ name: s.name.replace(/ says it has a dish| lists the dish.*| shows the dish.*| finds it/, ""), shows: () => s.shows(pages[i]), gone: () => s.gone(pages[i]) })),
      { name: "the kitchen entered from the street", shows: kitchenShows, gone: async () => !(await kitchenShows()) },
    ];
    // all screens are watched at the same time, each timed from the moment the vendor published
    const listed = await Promise.all(checks.map((c) => watch(c.shows)));
    checks.forEach((c, i) => results.push({ ok: listed[i] >= 0, name: `LISTED → ${c.name}`, note: listed[i] >= 0 ? `showed it ${listed[i].toFixed(1)} s after the vendor published, without a reload` : "never showed it (30 s)" }));
    // ---- the vendor cancels it: every screen must let go of it
    const cancel = await (await oc.request.post(base + `/api/vendor/listings/${mk.data.id}`, { data: { action: "cancel", reason: "test finished" } })).json(); if (!cancel.ok) throw new Error("cancel failed: " + cancel.error);
    const gone = await Promise.all(checks.map((c, i) => (listed[i] >= 0 ? watch(c.gone) : Promise.resolve(-2))));
    checks.forEach((c, i) => results.push({ ok: gone[i] >= 0 || gone[i] === -2, name: `CANCELLED → ${c.name}`, note: gone[i] === -2 ? "(it never showed it, so nothing to remove)" : gone[i] >= 0 ? `let go of it ${gone[i].toFixed(1)} s after the vendor cancelled` : "STILL showing it after 30 s" }));
    void t0;
  } finally {
    await browser.close().catch(() => undefined); await srv.stop();
    for (const r of results) console.log(`${r.ok ? "PASS " : "FAIL "} ${r.name}  — ${r.note}`);
    const fails = results.filter((r) => !r.ok); console.log(`\n${results.length - fails.length}/${results.length} screens followed the vendor by themselves`);
    if (fails.length) process.exitCode = 1;
  }
}
main().catch((e) => { console.error("FATAL", e.message ?? e); process.exit(1); });
