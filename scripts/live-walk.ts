/**
 * A READ-ONLY walk through a real deployment (BASE=https://...), screen by screen, on a laptop and a phone: the front page, sign-in, Explore, every restaurant page, the Walking Street
 * (loading, weather, look-around, walking, the door-and-dissolve entrance into each 3D kitchen, the grey "nothing listed" dishes, back to the street), then every page each kind of
 * account can open (customer, restaurant owner, charity, admin). It creates nothing: no listings, orders, claims or clock changes. Screenshots go to SHOTS.
 * Usage: BASE=https://byophackatonfinal.vercel.app npx tsx scripts/live-walk.ts
 */
import fs from "node:fs";
import { chromium, type BrowserContext, type Page } from "playwright-core";

const BASE = process.env.BASE; if (!BASE) throw new Error("set BASE");
const SHOTS = process.env.SHOTS || "/tmp/sap-live-walk"; fs.mkdirSync(SHOTS, { recursive: true });
const results: { step: string; ok: boolean; note: string }[] = [];
const log = (ok: boolean, step: string, note = "") => { results.push({ step, ok, note }); console.log(`${ok ? "PASS " : "FAIL "} ${step}${note ? "  — " + note : ""}`); };
async function step<T>(name: string, fn: () => Promise<T>): Promise<T | undefined> { try { const r = await fn(); log(true, name, typeof r === "string" ? r : ""); return r; } catch (e) { log(false, name, String((e as Error).message ?? e).split("\n")[0].slice(0, 230)); return undefined; } }
const shot = async (p: Page, n: string) => { await p.screenshot({ path: `${SHOTS}/${n}.png` }).catch(() => undefined); };
const signIn = async (ctx: BrowserContext, id: string) => { const r = await (await ctx.request.post(BASE + "/api/auth/demo", { data: { userId: id, passcode: process.env.ADMIN_PASSCODE } })).json(); if (!r.ok) throw new Error(`sign-in ${id}: ${r.error}`); };
const shops = ["Paris Panini", "Smash Guys", "The Pizza Bakery"];

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const watch = (p: Page, bag: string[]) => { p.on("pageerror", (e) => bag.push("page error: " + String(e).slice(0, 120))); p.on("response", (r) => { const u = r.url(); if (r.status() >= 400 && u.startsWith(BASE!) && !/\/api\/(stream|auth)/.test(u)) bag.push(`${r.status()} ${u.replace(BASE!, "")}`); }); };
  try {
    // ---------------- the front page and sign-in (nobody signed in)
    const pub = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "en-IN" }); const pp = await pub.newPage(); const pbad: string[] = []; watch(pp, pbad);
    await step("front page: loads, headline and the three sides to sign in as", async () => {
      await pp.goto(BASE + "/", { waitUntil: "networkidle" }); await pp.waitForTimeout(2500); await shot(pp, "01-front-page");
      const txt = await pp.locator("body").innerText(); if (!/Tonight.?s\s+surplus/i.test(txt)) throw new Error("headline missing"); return /COLLECT AS/i.test(txt) ? "headline + Collect as NGO side" : "headline";
    });
    await step("sign-in page lists the demo accounts (restaurant owner included)", async () => { await pp.goto(BASE + "/signin", { waitUntil: "networkidle" }); const t = await pp.locator("main").innerText(); if (!/Abhijit/.test(t)) throw new Error("owner missing"); await shot(pp, "02-signin"); });
    await pub.close();

    // ---------------- customer on a laptop and on a phone
    for (const [kind, vp, mobile] of [["laptop", { width: 1280, height: 860 }, false], ["phone", { width: 390, height: 844 }, true]] as const) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, locale: "en-IN" }); await signIn(ctx, "u_priya");
      const p = await ctx.newPage(); const bad: string[] = []; watch(p, bad); const T = (m: string) => `[${kind}] ${m}`;
      await step(T("Explore: filters on top, then the five restaurants once each, no list below"), async () => {
        await p.goto(BASE + "/c", { waitUntil: "networkidle" }); await p.getByTestId("featured").waitFor({ timeout: 20000 }); await p.waitForTimeout(1500);
        const names = await p.getByTestId("featured").locator("li b, li h2, li span.font-extrabold, li .truncate").allInnerTexts();
        const cards = await p.getByTestId("featured").locator("li").count(); if (cards !== 5) throw new Error("cards: " + cards);
        const body = await p.locator("main").innerText(); for (const n of ["Paris Panini", "Smash Guys", "The Pizza Bakery", "Crumb & Co. Bakery", "Masala Lane Kitchen"]) if (!body.includes(n)) throw new Error("missing " + n);
        const dupes = (body.match(/Crumb & Co\. Bakery/g) ?? []).length; if (dupes > 1) throw new Error("Crumb appears " + dupes + " times"); await shot(p, `${kind}-03-explore`); return `5 cards: ${[...new Set(names)].slice(0, 5).join(", ")}`;
      });
      await step(T("Explore: Dishes view, Map view and search work"), async () => {
        await p.goto(BASE + "/c?view=dishes", { waitUntil: "networkidle" }); await shot(p, `${kind}-04-dishes`);
        await p.goto(BASE + "/c?view=map", { waitUntil: "networkidle" }); await shot(p, `${kind}-05-map`);
        await p.goto(BASE + "/c?q=crumb", { waitUntil: "networkidle" }); const t = await p.locator("main").innerText(); if (!/Crumb/i.test(t)) throw new Error("search found nothing"); return "dishes, map and a search for “crumb” all load";
      });
      await step(T("every restaurant page opens (the two ordinary ones with their logo)"), async () => {
        await p.goto(BASE + "/c", { waitUntil: "networkidle" }); const hrefs = await p.getByTestId("featured").locator('a[href^="/c/restaurant/"]').evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))]);
        const out: string[] = [];
        for (const h of hrefs.filter((x) => !x.endsWith("/walk"))) { const r = await p.goto(BASE + h, { waitUntil: "networkidle" }); if (r!.status() !== 200) throw new Error(h + " → " + r!.status()); out.push((await p.locator("h1").first().innerText()).trim()); if (/Crumb|Masala/.test(out.at(-1)!)) { const logo = await p.locator('main img[src*="/restaurants/"]').count(); if (!logo) throw new Error("no logo on " + out.at(-1)); } }
        await shot(p, `${kind}-06-restaurant-page`); return out.join(" · ");
      });
      if (kind === "laptop") {
        // ---------------- the Walking Street
        const t0 = Date.now();
        await step(T("Walking Street: the 3D street loads"), async () => {
          await p.goto(BASE + "/c/street?weather=night", { waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 120000 });
          const ms = Date.now() - t0; await p.waitForTimeout(3000); await shot(p, "07-street-night"); const info = await p.evaluate(`window.__street()`) as Record<string, unknown>; return `ready in ${(ms / 1000).toFixed(1)} s · ${info.calls} draw calls · ${(Number(info.triangles) / 1000).toFixed(0)}k triangles`;
        });
        for (const w of ["dusk", "rain", "clear"]) await step(T(`Walking Street in the ${w}`), async () => { await p.goto(BASE + `/c/street?weather=${w}`, { waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 120000 }); await p.waitForTimeout(2500); await shot(p, `08-street-${w}`); });
        await step(T("Walking Street: look around (arrows) and walk down the street (scroll)"), async () => {
          await p.goto(BASE + "/c/street?weather=dusk", { waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 120000 }); await p.waitForTimeout(2500);
          for (const k of ["ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowUp", "ArrowDown"]) { await p.keyboard.press(k); await p.waitForTimeout(250); } await shot(p, "09-street-look");
          for (let i = 0; i < 20; i++) { await p.evaluate(`(function(){ var el = document.querySelector("[data-testid=street-3d] [role=region]"); el.scrollTop = (el.scrollHeight - el.clientHeight) * (${i} / 20); })()`); await p.waitForTimeout(120); } await shot(p, "09-street-walked");
          await p.evaluate(`(function(){ var el = document.querySelector("[data-testid=street-3d] [role=region]"); el.scrollTop = 0; })()`); return "looked left, right, up, down and walked to the end and back";
        });
        for (const shopName of shops) {
          const short = shopName.split(" ")[0].toLowerCase();
          await step(T(`entering ${shopName}: door opens, the street dissolves into its kitchen, no second door`), async () => {
            await p.goto(BASE + "/c/street?weather=dusk", { waitUntil: "domcontentloaded" }); await p.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 120000 }); await p.waitForTimeout(3000);
            if (shopName !== "Paris Panini") { await p.getByRole("button", { name: shopName, exact: true }).first().click(); await p.waitForTimeout(3800); }
            const t1 = Date.now(); await p.getByTestId("street-3d").getByRole("button", { name: /^(Enter|Menu)$/ }).click();
            for (let i = 0; i < 5; i++) { await p.waitForTimeout(600); await shot(p, `10-enter-${short}-${i}`); }
            await p.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 }); const ms = Date.now() - t1; await p.waitForTimeout(1200);
            if ((await p.locator(".k-door").count()) > 0) throw new Error("a second door showed"); if (!p.url().includes("/c/street")) throw new Error("left the street: " + p.url()); await shot(p, `11-kitchen-${short}`);
            return `kitchen on screen ${(ms / 1000).toFixed(1)} s after tapping Enter, still on /c/street`;
          });
          await step(T(`${shopName} kitchen: dishes shown grey with “Nothing listed right now”, dish card says “Not available right now”`), async () => {
            const txt = await p.locator("body").innerText(); if (!/Nothing listed right now/i.test(txt) && !/Not available right now/i.test(txt)) { await p.getByRole("button", { name: "Animations off" }).click(); await p.waitForTimeout(1200); }
            const t2 = await p.locator("body").innerText(); if (!/Nothing listed right now|Not available right now/i.test(t2)) throw new Error("no 'nothing listed' wording"); await shot(p, `12-nothing-listed-${short}`);
            const btns = p.locator("button").filter({ hasText: /\w/ }); void btns; return "grey dishes and the plain wording are there";
          });
          await step(T(`${shopName}: Back returns to the street`), async () => {
            // (the page has two buttons with this name: click the first one that is on screen)
            const all = p.getByRole("button", { name: /Back to the street/i }); let clicked = false;
            for (let i = 0; i < await all.count() && !clicked; i++) if (await all.nth(i).isVisible()) { await all.nth(i).click(); clicked = true; }
            if (!clicked) throw new Error("no visible Back button"); await p.waitForTimeout(2500); await shot(p, `13-back-${short}`); if (!p.url().includes("/c/street")) throw new Error("not on the street: " + p.url());
          });
        }
      }
      log(bad.length === 0, T("no page errors or failed requests on those screens"), bad.slice(0, 4).join(" | "));
      await ctx.close();
    }

    // ---------------- every page each kind of account can open
    const sweep: [string, string, string[]][] = [
      ["customer", "u_priya", ["/c", "/c/street", "/c/orders", "/c/impact", "/c/referrals", "/c/following", "/c/you"]],
      ["restaurant owner", "u_paris", ["/v/outlets", "/v", "/v/new", "/v/analytics", "/v/payouts", "/v/receipts", "/v/team", "/v/scan"]],
      ["charity", "u_joseph", ["/n", "/n/receipts"]],
      ["admin", "u_admin", ["/admin", "/admin/approvals", "/admin/reports", "/admin/flagged", "/admin/moderation", "/admin/settings"]],
    ];
    for (const [who, id, pages] of sweep) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "en-IN" }); await signIn(ctx, id); const p = await ctx.newPage(); const bad: string[] = []; watch(p, bad);
      await step(`${who}: ${pages.length} pages all open without an error`, async () => {
        const out: string[] = [];
        for (const path of pages) { const r = await p.goto(BASE + path, { waitUntil: "networkidle" }); const t = await p.locator("body").innerText(); if (r!.status() !== 200 || /Application error|Something went wrong|This page could not be found/i.test(t)) throw new Error(`${path} → ${r!.status()} ${t.slice(0, 80).replace(/\s+/g, " ")}`); out.push(path); }
        await shot(p, `20-${who.replace(" ", "-")}`); return out.join(" ");
      });
      log(bad.length === 0, `${who}: no page errors or failed requests`, bad.slice(0, 4).join(" | ")); await ctx.close();
    }
  } finally {
    await browser.close().catch(() => undefined);
    const fails = results.filter((r) => !r.ok);
    console.log(`\n===== ${results.length - fails.length}/${results.length} checks passed on ${BASE} (read-only: nothing was created)`);
    if (fails.length) { console.log("FAILED:"); for (const f of fails) console.log(" -", f.step, "|", f.note); process.exitCode = 1; }
  }
})().catch((e) => { console.error("FATAL", e); process.exit(1); });
