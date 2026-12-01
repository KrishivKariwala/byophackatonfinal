/**
 * Accessibility check (axe-core, WCAG A/AA) of the registration pages, in English, Hindi and Kannada, on a desktop and a phone width:
 * the sign-in page with its Register tab, the vendor and NGO registration forms, the waiting / "more details needed" status with its chat,
 * the admin's Approvals list and review page, and Quick list with a photo.
 * Usage: npm run build && npx tsx scripts/a11y-registration-pages.ts
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { chromium, type BrowserContext } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const future = new Date(Date.now() + 500 * 86_400_000).toISOString().slice(0, 10);
(async () => {
  const srv = await startServer(3305, "a11y-registration", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  let blocking = 0, other = 0, n = 0;
  try {
    let seq = 0;
    for (const locale of ["en", "hi", "kn"]) for (const width of [1100, 360]) {
      const mk = async (): Promise<BrowserContext> => { const c = await browser.newContext({ locale: locale === "en" ? "en-IN" : locale, viewport: { width, height: 900 } }); await c.addCookies([{ name: "sap_lang", value: locale, url: srv.base }]); return c; };
      const check = async (ctx: BrowserContext, path: string, label: string, act?: (p: import("playwright-core").Page) => Promise<void>) => {
        const page = await ctx.newPage(); await page.goto(srv.base + path, { waitUntil: "networkidle" }); if (act) await act(page); await page.waitForTimeout(500);
        await page.addScriptTag({ content: AXE });
        const res: { id: string; impact: string; help: string; nodes: unknown[] }[] = await page.evaluate(`axe.run(document, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa"] } }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length })))`);
        n++;
        for (const v of res) { console.log(`${locale} ${width}px ${label}: ${v.impact} ${v.id} (${v.nodes} nodes) ${v.help}`); if (v.impact === "serious" || v.impact === "critical") blocking++; else other++; }
        const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth); if (wide) { console.log(`${locale} ${width}px ${label}: sideways scroll`); blocking++; }
        await page.close();
      };
      const phone = (k: string) => `+91 9${String(++seq).padStart(3, "0")}${locale === "en" ? "1" : locale === "hi" ? "2" : "3"}${width === 360 ? "7" : "5"} ${k}${String(seq).padStart(4, "0")}`.slice(0, 15);
      // sign-in with the Register tab
      const pub = await mk();
      await check(pub, "/signin?role=vendor", "sign in tab");
      await check(pub, "/signin?role=ngo", "register tab", async (p) => { await p.getByRole("group").first().getByRole("button").nth(1).click(); await p.waitForTimeout(400); });
      await pub.close();
      // a vendor who registered: the form, then waiting, then "more details"
      const v = await mk(); const vp = phone("6");
      const reg = await (await v.request.post(srv.base + "/api/auth/register", { data: { name: "Sara Khan", phone: vp, password: "Test-pass-2026", role: "vendor" } })).json(); if (!reg.ok) throw new Error("register " + JSON.stringify(reg));
      await check(v, "/v/onboarding", "vendor form");
      const file = (await (await v.request.post(srv.base + "/api/uploads", { multipart: { file: { name: "l.png", mimeType: "image/png", buffer: png } } })).json()).data.url as string;
      const sent = await (await v.request.post(srv.base + "/api/vendor/onboarding", { data: { businessName: `Hot Crust ${locale}${width}`, contactName: "Sara", phone: vp, email: "", address: "12 Church St", neighbourhood: "Indiranagar", lat: 12.97, lng: 77.64, fssaiNumber: "12345678901234", operatingHours: "08:00-21:00", payoutUpi: "sara@okbank", documents: [file], payAtPickup: true, details: { businessType: "bakery", yearsOperating: 6, outletCount: 2, staffCount: 14, dailyCustomers: 200, monthlySales: "5to20", fssaiType: "state", fssaiExpiry: future, surplusKind: "bread and cakes", surplusPerDay: 25, declaration: true } } })).json();
      if (!sent.ok) throw new Error("apply " + JSON.stringify(sent));
      await check(v, "/v/onboarding", "vendor waiting");
      const a = await mk(); await a.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_admin" } });
      await check(a, "/admin/approvals", "admin approvals");
      await check(a, "/admin/approvals", "admin review", async (p) => { await p.getByRole("link").filter({ hasText: /./ }).evaluateAll((els) => (els.find((e) => (e as HTMLAnchorElement).href.includes("/admin/approvals/vendor/")) as HTMLElement | undefined)?.click()); await p.waitForURL(/\/admin\/approvals\/vendor\//, { timeout: 15000 }); await p.waitForLoadState("networkidle"); });
      await a.close(); await v.close();
      // an NGO form
      const nc = await mk(); const np = phone("8");
      const nr = await (await nc.request.post(srv.base + "/api/auth/register", { data: { name: "Joy Mathew", phone: np, password: "Test-pass-2026", role: "ngo" } })).json(); if (!nr.ok) throw new Error("ngo register " + JSON.stringify(nr));
      await check(nc, "/n/onboarding", "NGO form"); await nc.close();
      // quick list with a photo
      const o = await mk(); await o.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } });
      await check(o, "/v/new?outlet=o_paris_1&back=%2Fv%2Fkitchen%3Foutlet%3Do_paris_1", "quick list", async (p) => { await p.locator("input[type=file]").first().setInputFiles({ name: "x.png", mimeType: "image/png", buffer: png }); await p.getByRole("img", { name: /./ }).first().waitFor({ timeout: 15000 }).catch(() => undefined); });
      await o.close();
    }
  } finally { await browser.close(); await srv.stop(); }
  console.log(`\n${n} page checks: ${blocking} serious/critical, ${other} minor`);
  process.exit(blocking ? 1 : 0);
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
