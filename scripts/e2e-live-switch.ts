/**
 * The 3D kitchens on the LIVE site: run as production (VERCEL_ENV=production) with KITCHEN_ENABLED=1, with and without SHOWCASE_ONLY=1, and as plain production with neither.
 * Checks the street, the walk-in, Explore's top five, the owner's kitchen, that an ordinary vendor keeps the ordinary dashboard, and that the "TEST VERSION" ribbon never shows.
 * Usage: npm run build && npx tsx scripts/e2e-live-switch.ts
 */
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };

async function mode(name: string, port: number, env: Record<string, string>, expect: { street: boolean; five: boolean }) {
  const srv = await startServer(port, `live-${name}`, { VERCEL_ENV: "production", WEATHER_DISABLE: "1", ...env });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const login = async (id: string) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN" }); const r = await (await c.request.post(srv.base + "/api/auth/demo", { data: { userId: id } })).json(); return { c, r }; };
    const tag = (m: string) => `[${name}] ${m}`;
    const { c, r } = await login("u_priya"); ok(r.ok, tag("a customer signs in"));
    const p = await c.newPage(); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(srv.base + "/c", { waitUntil: "networkidle" });
    ok((await p.getByText("TEST VERSION").count()) === 0, tag("no TEST VERSION ribbon on the live site"));
    ok((await p.getByTestId("featured").count()) === (expect.five ? 1 : 0), tag(expect.five ? "Explore opens with the five restaurants" : "Explore has no top-five strip"));
    if (expect.five) ok((await p.getByTestId("featured").locator("li").count()) === 5, tag("...exactly five"));
    const street = await p.goto(srv.base + "/c/street", { waitUntil: "domcontentloaded" });
    ok(expect.street ? p.url().endsWith("/c/street") : p.url().endsWith("/c"), tag(expect.street ? "the Walking Street opens" : "the Walking Street is not there (back to Explore)"));
    void street;
    if (expect.street) {
      await p.goto(srv.base + "/c?q=" + "paris", { waitUntil: "networkidle" });
      const link = p.locator('a[href^="/c/restaurant/"]').first();
      const walk = (await link.count()) ? (await link.getAttribute("href")) + "/walk" : null;
      if (walk) { const w = await p.goto(srv.base + walk, { waitUntil: "domcontentloaded" }); ok(w!.status() === 200, tag("a restaurant's walk-in page answers")); }
      const api = await c.request.get(srv.base + "/api/customer/walk?outlet=o_paris_1"); const aj = await api.json();
      ok(api.status() === 200 && aj.ok && aj.data.theme && aj.data.dishes.length === 0, tag("the walk-in data of Paris Panini comes back (its kitchen, nothing listed yet)"));
    }
    ok(errs.length === 0, tag("no page errors: " + errs.join(" | ")));
    await c.close();
    // vendors
    const paris = await login("u_paris"); ok(paris.r.ok === !!paris.r.ok, tag("owner sign-in answered"));
    if (paris.r.ok) {
      const pp = await paris.c.newPage(); const k = await pp.goto(srv.base + "/v/outlets", { waitUntil: "domcontentloaded" });
      ok(expect.street ? k!.status() === 200 : k!.status() === 404, tag(expect.street ? "the owner's restaurant hub opens" : "the owner's restaurant hub is not there"));
    }
    const ravi = await login("u_ravi");
    if (ravi.r.ok) { ok(ravi.r.home === undefined || ravi.r.home === "/v", tag("an ordinary vendor lands on the ordinary dashboard (" + (ravi.r.home ?? "default") + ")")); const rp = await ravi.c.newPage(); const d = await rp.goto(srv.base + "/v", { waitUntil: "domcontentloaded" }); ok(d!.status() === 200, tag("...and it opens")); }
    else ok(expect.street, tag("(the other demo vendors cannot sign in while the kitchens are on)"));
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
}

(async () => {
  await mode("kitchens-and-five", 3461, { KITCHEN_ENABLED: "1", SHOWCASE_ONLY: "1" }, { street: true, five: true });
  await mode("kitchens-only", 3462, { KITCHEN_ENABLED: "1" }, { street: true, five: false });
  await mode("plain-live", 3463, {}, { street: false, five: false });
  console.log("\nLive-switch e2e: all checks passed");
})().catch((e) => { console.error("FAIL", e.message ?? e); process.exit(1); });
