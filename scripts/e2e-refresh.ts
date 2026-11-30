/**
 * A browser refresh keeps you where you are: on every important page of every kind of account (customer, restaurant owner, charity, admin), on a laptop and on a phone, a
 * reload stays on the same address, stays signed in and shows the same page; deep addresses with options (filters, ids) survive it; the 3D street and the kitchen reload on /c/street.
 * Only the main screen itself ("/") starts signed out, as before.
 * Usage: npm run build && npx tsx scripts/e2e-refresh.ts        (BASE=... for a running server)
 */
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const WHO: [string, string, string[]][] = [
  ["customer", "u_priya", ["/c", "/c?q=crumb", "/c?view=dishes", "/c/orders", "/c/impact", "/c/following", "/c/you", "/c/street?weather=dusk"]],
  ["restaurant owner", "u_paris", ["/v", "/v/past", "/v/past?status=ended&range=90", "/v/new", "/v/analytics?range=30", "/v/payouts", "/v/scan", "/v/outlets"]],
  ["charity", "u_joseph", ["/n", "/n?all=1", "/n/receipts", "/n/distribution", "/n/distribution?from=2026-01-01&to=2026-12-31"]],
  ["admin", "u_admin", ["/admin", "/admin/approvals", "/admin/settings"]],
];

async function main() {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3481, "refresh", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  try {
    for (const [kind, vp, mobile] of [["laptop", { width: 1280, height: 860 }, false], ["phone", { width: 390, height: 844 }, true]] as const) {
      for (const [who, id, pages] of WHO) {
        const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, locale: "en-IN" });
        const r = await (await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: id } })).json(); if (!r.ok) throw new Error("sign-in " + id);
        const p = await ctx.newPage(); const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e)));
        const cookie = async () => (await ctx.cookies()).some((c) => c.name === "sap_session" && c.value);
        for (const path of pages) {
          await p.goto(srv.base + path, { waitUntil: "networkidle" });
          const before = (await p.locator("h1").first().innerText().catch(() => "")).trim(), url0 = p.url();
          await p.reload({ waitUntil: "networkidle" });
          ok(p.url() === url0, `[${kind}] ${who}: refreshing ${path} stays on ${new URL(url0).pathname + new URL(url0).search}`);
          ok(await cookie(), `[${kind}] ${who}: ...and is still signed in`);
          const after = (await p.locator("h1").first().innerText().catch(() => "")).trim(); ok(after === before && after !== "" || before === "", `[${kind}] ${who}: ...and shows the same page ("${after.slice(0, 30)}")`);
        }
        ok(errs.length === 0, `[${kind}] ${who}: no page errors across the refreshes: ${errs.join(" | ")}`);
        await ctx.close();
      }
    }
    // the 3D street: refresh while standing in a kitchen (the street pushes a history step for it) comes back to the street, not the main screen
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "en-IN" }); await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } });
    const p = await ctx.newPage(); await p.goto(srv.base + "/c/street?weather=dusk", { waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 }); await p.waitForTimeout(3000);
    await p.getByTestId("street-3d").getByRole("button", { name: /^(Enter|Menu)$/ }).click(); await p.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 });
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 });
    ok(new URL(p.url()).pathname === "/c/street", "refreshing inside a restaurant's kitchen comes back to the Walking Street, not the main screen");
    ok((await ctx.cookies()).some((c) => c.name === "sap_session" && c.value), "...still signed in");
    // the main screen itself: opening or refreshing it still starts signed out
    await p.goto(srv.base + "/", { waitUntil: "networkidle" }); ok(!(await ctx.cookies()).some((c) => c.name === "sap_session" && c.value), "opening the main screen starts signed out (unchanged)");
    await ctx.close();
    console.log("\nRefresh e2e: all checks passed");
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
}
main().catch((e) => { console.error("FAIL", e.message ?? e); process.exit(1); });
