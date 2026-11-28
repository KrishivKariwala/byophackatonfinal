/**
 * Regression check for the empty band between the sign-in screens (customer "Find food", vendor "List surplus", NGO "Collect food", and the side picker) and the footer
 * (the two lines "Rescuing good food..." / "Demo build..."), on both tabs (Sign in and Register) and at each step, in English, Hindi and Kannada, from a phone to a wide desktop.
 * Usage: npm run build && npx tsx scripts/check-signin-gap.ts        (BASE=http://localhost:3100 to use a running server)
 */
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3307, "signin-gap", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  let bad = 0, n = 0;
  try {
    for (const lang of ["en", "hi", "kn"]) for (const w of [320, 390, 768, 1440]) for (const h of [800]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "en-IN" });
      await ctx.addCookies([{ name: "sap_lang", value: lang, url: srv.base }]);
      const page = await ctx.newPage(); page.setDefaultTimeout(8000);
      const measure = async (label: string) => {
        await page.waitForTimeout(250);
        const m = await page.evaluate(() => {
          const foot = document.querySelector("footer") as HTMLElement | null, main = document.querySelector("main") as HTMLElement | null;
          if (!foot || !main) return null;
          let low = 0; main.querySelectorAll("*").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) low = Math.max(low, r.bottom + scrollY); });
          const ft = foot.getBoundingClientRect().top + scrollY;
          // the tabs, and the first thing under them
          const grp = document.querySelector('[role=group][aria-label]') as HTMLElement | null; let tabGap: number | null = null;
          if (grp) { const nxt = grp.nextElementSibling as HTMLElement | null; if (nxt) tabGap = Math.round(nxt.getBoundingClientRect().top - grp.getBoundingClientRect().bottom); }
          return { gap: Math.round(ft - low), tabGap, wide: document.documentElement.scrollWidth > innerWidth };
        });
        n++;
        if (!m) { console.log(`${lang} ${w}x${h} ${label}: no footer/main found`); bad++; return; }
        const plain = /side picker|all demo accounts/.test(label); // ordinary pages keep the footer's normal 64px top margin; only the full-height role screens must sit flush on it
        if (m.gap > (plain ? 70 : 1) || m.wide || (m.tabGap !== null && (m.tabGap < 4 || m.tabGap > 40))) { console.log(`${lang} ${w}x${h} ${label}: gap above footer ${m.gap}px, tab gap ${m.tabGap}, sideways scroll ${m.wide}`); bad++; }
      };
      await page.goto(srv.base + "/signin", { waitUntil: "networkidle" }); await measure("side picker");
      await page.goto(srv.base + "/signin?all=1", { waitUntil: "networkidle" }); await measure("all demo accounts");
      for (const role of ["customer", "vendor", "ngo"]) {
        await page.goto(srv.base + `/signin?role=${role}`, { waitUntil: "networkidle" });
        const grp = page.locator("[role=group][aria-label]").first();
        const tabs = (await grp.count()) ? 2 : 1;
        for (let t = 0; t < tabs; t++) {
          if (tabs === 2) await grp.getByRole("button").nth(t).click();
          await measure(`${role} ${t === 0 ? "sign in" : "register"} tab`);
          // the taller step after the code is sent (a name too, on the Register tab)
          const form = page.locator("form").first();
          await form.locator("input[inputmode=tel]").fill("+91 98765 43210");
          const name = form.locator("input:not([inputmode=tel])"); if (await name.count()) await name.first().fill("Test Person");
          await form.evaluate((f) => (f as HTMLFormElement).requestSubmit());
          await measure(`${role} ${t === 0 ? "sign in" : "register"} code step`);
          if (tabs === 2 && t === 0) { await page.goto(srv.base + `/signin?role=${role}`, { waitUntil: "networkidle" }); }
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); await srv.stop(); }
  console.log(`${n} screens measured, ${bad} problem(s)`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
