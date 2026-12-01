/**
 * Accessibility check (axe-core, WCAG A/AA) of the TEST-BUILD-ONLY restaurant pages (the outlet chooser, and each restaurant's door, kitchen list and
 * kitchen with a dish open: Paris Panini, Smash Guys and The Pizza Bakery), in English, Hindi and Kannada. These pages do not exist on the live site, so the normal audit (npm run a11y:audit) cannot reach them.
 * Usage: npm run build && npx tsx scripts/a11y-kitchen-pages.ts
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
(async () => {
  const srv = await startServer(3302, "a11y-kitchen", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  let blocking = 0, other = 0, n = 0;
  try {
    for (const locale of ["en", "hi", "kn"]) {
      const ctx = await browser.newContext({ locale: locale === "en" ? "en-IN" : locale, viewport: { width: 1100, height: 900 } });
      await ctx.addCookies([{ name: "sap_lang", value: locale, url: srv.base }]);
      const r = await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } });
      if (!(await r.json()).ok) throw new Error("sign-in failed");
      const page = await ctx.newPage();
      const axe = async (label: string) => {
        await page.addScriptTag({ content: AXE });
        const res: { id: string; impact: string; help: string; nodes: unknown[]; detail: string }[] = await page.evaluate(`axe.run(document, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa"] } }).then(function(r){ return r.violations.map(function(v){ return { id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, detail: v.nodes.map(function(x){ return x.target.join(' ') + ' => ' + (x.any[0] && x.any[0].message || ''); }).join(' | ') }; }); })`);
        n++;
        for (const v of res) { console.log(`${locale} ${label}: ${v.impact} ${v.id} (${v.nodes} nodes) ${v.help}\n     ${v.detail}`); if (v.impact === "serious" || v.impact === "critical") blocking++; else other++; }
      };
      await page.goto(srv.base + "/v/outlets", { waitUntil: "load" }); await page.waitForTimeout(900); await axe("/v/outlets");
      for (const outlet of ["o_paris_1", "o_smash_1", "o_pita_2"]) {
        // the quick menu list ("Animations off")
        await page.evaluate(`try { localStorage.setItem("sap-kitchen-anim", "off"); } catch (e) {}`);
        await page.goto(`${srv.base}/v/kitchen?outlet=${outlet}`, { waitUntil: "load" }); await page.waitForTimeout(1200); await axe(`${outlet} list`);
        // the door, and the kitchen with a dish open
        await page.evaluate(`try { localStorage.setItem("sap-kitchen-anim", "on"); } catch (e) {}`);
        await page.goto(`${srv.base}/v/kitchen?outlet=${outlet}&door=1`, { waitUntil: "load" });
        if (!(await page.locator(".k-skip").waitFor({ timeout: 30000 }).then(() => true, () => false))) { console.log(`skip  ${outlet}: no WebGL here`); continue; }
        await page.waitForTimeout(800); await axe(`${outlet} door`);
        await page.click(".k-skip"); await page.waitForFunction(`typeof window.__kitchen === "function"`, null, { timeout: 60000 }); await page.waitForTimeout(3500);
        await page.locator("nav button").first().click(); await page.getByRole("dialog").waitFor({ timeout: 15000 }); await page.waitForTimeout(900); await axe(`${outlet} kitchen, dish open`);
      }
      // restaurant requests: the form, a request's status page and chat (vendor), the review page and the list (admin)
      {
        const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
        const up = async () => (await (await ctx.request.post(srv.base + "/api/uploads", { multipart: { file: { name: "p.png", mimeType: "image/png", buffer: png } } })).json()).data.url as string;
        const photos = [await up(), await up(), await up()];
        const paper = (await (await ctx.request.post(srv.base + "/api/uploads", { multipart: { file: { name: "licence.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") } } })).json()).data.url as string;
        const made = await (await ctx.request.post(srv.base + "/api/restaurant-requests", { data: { restaurantName: `Dosa Camp ${locale}`, tagline: "crisp dosas", cuisine: "South Indian", branch: { name: "Indiranagar", address: "100 Feet Road, Indiranagar", neighbourhood: "Indiranagar", hours: "08:00-22:00" }, contact: { name: "Meera", phone: "+91 98765 43210", email: "m@example.com" }, theme: { styles: ["cosy"], colors: ["#7a1f1f"], fontFeel: "serif", room: "hall", mood: "warm brass lamps", links: ["https://example.com"] }, photos, menu: [{ name: "Masala dosa", price: 120, veg: true, description: "with sambar" }, { name: "Ghee roast", price: 150, veg: true }, { name: "Chicken 65", price: 220, veg: false }], licence: { fssaiNumber: "12345678901234", fssaiExpiry: "2031-03-31" }, documents: [paper], declared: true } })).json();
        if (!made.ok) throw new Error("request failed: " + made.error);
        const actx = await browser.newContext({ locale: locale === "en" ? "en-IN" : locale, viewport: { width: 1100, height: 900 } });
        await actx.addCookies([{ name: "sap_lang", value: locale, url: srv.base }]);
        await actx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_admin" } });
        await actx.request.post(`${srv.base}/api/restaurant-requests/${made.data.id}/decision`, { data: { decision: "needs_info", note: "Please add your FSSAI number." } });
        await ctx.request.post(`${srv.base}/api/restaurant-requests/${made.data.id}/messages`, { data: { text: "Sure.", attachments: [photos[0]] } });
        for (const [label, path] of [["request form", "/v/restaurants/new"], ["request status", `/v/restaurants/requests/${made.data.id}`], ["request edit", `/v/restaurants/requests/${made.data.id}/edit`], ["owner page with requests", "/v/outlets"]] as const) {
          await page.goto(srv.base + path, { waitUntil: "load" }); await page.waitForTimeout(900); await axe(label);
        }
        const ap = await actx.newPage(); const axeAdmin = async (label: string) => { await ap.addScriptTag({ content: AXE }); const res: { id: string; impact: string; help: string; nodes: unknown[] }[] = await ap.evaluate(`axe.run(document, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa"] } }).then(function(r){ return r.violations.map(function(v){ return { id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length }; }); })`); n++; for (const v of res) { console.log(`${locale} ${label}: ${v.impact} ${v.id} (${v.nodes} nodes) ${v.help}`); if (v.impact === "serious" || v.impact === "critical") blocking++; else other++; } };
        for (const [label, path] of [["admin requests", "/admin/restaurants"], ["admin review", `/admin/restaurants/${made.data.id}`], ["admin report", `/admin/restaurants/${made.data.id}/report`]] as const) { await ap.goto(srv.base + path, { waitUntil: "load" }); await ap.waitForTimeout(900); await axeAdmin(label); }
        await actx.close();
      }
      await ctx.close();
    }
  } finally { await browser.close(); await srv.stop(); }
  console.log(`${n} screen-language pairs audited: ${blocking} serious/critical, ${other} minor/moderate violations`);
  process.exit(blocking ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
