/**
 * A polish audit of every customer screen, on the smallest phone (320 px), a normal phone (390 px) and a laptop, in English, Hindi and Kannada: sideways scroll (fails),
 * and touch targets smaller than 44 px (listed, so they can be fixed or justified). Text links inside sentences are exempt, as the guidelines allow.
 * Usage: npm run build && npx tsx scripts/audit-consumer-polish.ts        (BASE=http://localhost:3100 to use a running server)
 */
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const PATHS = ["/c", "/c?view=dishes", "/c?q=pizza", "/c/street", "/c/street?q=pizza", "/c/alerts", "/c/passport", "/c/you", "/c/orders", "/c/impact", "/c/following", "/c/referrals",
  "/c/restaurant/o_paris_1", "/c/restaurant/o_1", "/c/restaurant/o_pita_2"];
(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3323, "audit-consumer", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  let sideways = 0, small = 0, n = 0; const seen = new Map<string, number>();
  try {
    for (const locale of ["en", "hi", "kn"]) for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
      const ctx = await browser.newContext({ locale: "en-IN", viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
      await ctx.addCookies([{ name: "sap_lang", value: locale, url: srv.base }]);
      await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } });
      await ctx.addInitScript(`try { localStorage.setItem("sap-street-mode", "lane"); } catch (e) {}`);
      const page = await ctx.newPage();
      for (const path of PATHS) {
        await page.goto(srv.base + path, { waitUntil: "networkidle" }); await page.waitForTimeout(400); n++;
        if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) { console.log(`SIDEWAYS ${locale} ${w}px ${path}`); sideways++; }
        if (w < 500) {
          const bad: { what: string; w: number; h: number }[] = await page.evaluate(`(() => {
            const out = [];
            for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=option]")) {
              const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
              const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[inert],[aria-hidden=true]") || el.closest(".sr-only")) continue;
              if (el.tagName === "A" && el.closest("p, li > span, label") && cs.display === "inline") continue; // a link inside a sentence
              if (el.tagName === "INPUT" && (el.type === "checkbox" || el.type === "radio")) { const l = el.closest("label"); if (l) { const lr = l.getBoundingClientRect(); if (lr.height >= 44) continue; } }
              if (r.height < 43.5 || r.width < 43.5) out.push({ what: el.tagName.toLowerCase() + ":" + ((el.getAttribute("aria-label") || el.textContent || el.getAttribute("href") || "").trim().replace(/\\s+/g, " ").slice(0, 36)), w: Math.round(r.width), h: Math.round(r.height) });
            }
            return out;
          })()`) as never;
          for (const b of bad) { small++; const k = `${path} ${b.what} ${b.w}x${b.h}`; seen.set(k, (seen.get(k) ?? 0) + 1); }
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); await srv.stop(); }
  const list = [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
  console.log(`\n${n} screens: ${sideways} with sideways scroll, ${small} touch targets under 44 px (${seen.size} distinct)`);
  for (const [k, c] of list) console.log(`  ${c}x ${k}`);
  process.exit(sideways ? 1 : 0);
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
