/**
 * Every dropdown in the app, driven from the KEYBOARD in real Chrome, and checked with axe while it is OPEN:
 *   - the button says what it opens (aria-haspopup) and whether it is open (aria-expanded), and has a name;
 *   - Enter, Space (and ArrowDown / ArrowUp on a menu) open it and put focus inside it;
 *   - ArrowDown / ArrowUp / Home / End move between the items of a menu; Escape closes and returns focus to the button; Tab closes a menu and returns focus to the button;
 *   - a click opens it, a click outside closes it;
 *   - axe (WCAG 2.1 A and AA, incl. colour contrast) finds no serious or critical violation with it open.
 * Pages: the header of every kind of visitor, the vendor's listing menus, an order's menu, the admin's report actions, the NGO's claim menus.
 * Usage: npm run build && npx tsx scripts/e2e-a11y-menus.ts      Writes test-results/a11y-menus.json
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { chromium, type Page, type Locator } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const results: { page: string; menu: string; kind: string; ok: boolean; problems: string[] }[] = [];

async function axeOpen(p: Page): Promise<string[]> {
  await p.addScriptTag({ content: AXE }).catch(() => undefined);
  return p.evaluate(async (tags) => {
    // @ts-expect-error injected
    const r = await axe.run(document, { runOnly: { type: "tag", values: tags } });
    return r.violations.filter((v: { impact: string }) => v.impact === "serious" || v.impact === "critical").map((v: { id: string; help: string; nodes: { target: unknown }[] }) => `axe ${v.id}: ${v.help} (${v.nodes.length}; e.g. ${JSON.stringify(v.nodes[0]?.target)})`);
  }, TAGS);
}

async function checkMenu(p: Page, where: string, btn: Locator, index: number) {
  const problems: string[] = [];
  const bad = (m: string) => problems.push(m);
  const name = (await btn.getAttribute("aria-label")) ?? (await btn.innerText()).trim();
  const popup = await btn.getAttribute("aria-haspopup"); const isMenu = popup === "menu";
  if (!name) bad("the button has no accessible name");
  if (popup !== "menu" && popup !== "dialog") bad(`aria-haspopup is ${popup}`);
  if ((await btn.getAttribute("aria-expanded")) !== "false") bad("closed button should say aria-expanded=false");
  await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
  const panelOf = () => p.locator(`[role="${isMenu ? "menu" : "dialog"}"]`).first();
  const inside = () => p.evaluate(() => { const a = document.activeElement; return !!a && !!a.closest('[role="menu"],[role="dialog"]'); });
  const onBtn = async () => btn.evaluate((b) => document.activeElement === b);

  // Enter opens, focus goes inside
  await btn.focus(); await p.keyboard.press("Enter"); await panelOf().waitFor({ timeout: 4000 }).catch(() => bad("Enter did not open it"));
  if ((await btn.getAttribute("aria-expanded")) !== "true") bad("open button should say aria-expanded=true");
  if (!(await inside())) bad("focus did not move into the opened menu");
  if (!(await panelOf().getAttribute("aria-label"))) bad("the opened panel has no accessible name");
  if (isMenu) {
    const items = panelOf().locator('[role^="menuitem"]'); const n = await items.count();
    if (n === 0) bad("a menu with no menu items");
    const act = () => p.evaluate(() => (document.activeElement as HTMLElement)?.innerText?.trim().slice(0, 30) ?? "");
    const first = await act(); if (n > 1) { await p.keyboard.press("ArrowDown"); const second = await act(); if (second === first) bad("ArrowDown did not move to the next item"); await p.keyboard.press("ArrowUp"); if ((await act()) !== first) bad("ArrowUp did not come back"); }
    await p.keyboard.press("End"); const last = await act(); await p.keyboard.press("ArrowDown"); if ((await act()) !== first && n > 1) bad("ArrowDown on the last item should wrap to the first");
    await p.keyboard.press("Home"); if ((await act()) !== first) bad("Home did not go to the first item");
    if (n > 1 && last === first) bad("End did not go to the last item");
  }
  for (const v of await axeOpen(p)) bad(v);
  // Escape closes and returns focus to the button
  await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  if ((await panelOf().count()) !== 0) bad("Escape did not close it");
  if (!(await onBtn())) bad("focus did not return to the button after Escape");
  if ((await btn.getAttribute("aria-expanded")) !== "false") bad("after closing it should say aria-expanded=false");
  // Space opens too; Tab closes a menu and puts focus back on its button
  await p.keyboard.press("Space"); await panelOf().waitFor({ timeout: 4000 }).catch(() => bad("Space did not open it"));
  if (isMenu) { await p.keyboard.press("Tab"); await p.waitForTimeout(100); if ((await panelOf().count()) !== 0 || !(await onBtn())) bad("Tab should close the menu and keep focus on its button"); }
  else { await p.keyboard.press("Escape"); }
  // ArrowDown / ArrowUp on the closed button
  if (isMenu) {
    await btn.focus(); await p.keyboard.press("ArrowDown"); await panelOf().waitFor({ timeout: 3000 }).catch(() => bad("ArrowDown on the button did not open it"));
    if (!(await inside())) bad("ArrowDown should put focus on the first item"); await p.keyboard.press("Escape");
    await btn.focus(); await p.keyboard.press("ArrowUp"); await panelOf().waitFor({ timeout: 3000 }).catch(() => bad("ArrowUp on the button did not open it"));
    const lastIsFocused = await p.evaluate(() => { const a = document.activeElement; const m = a?.closest('[role="menu"]'); if (!m) return false; const it = Array.from(m.querySelectorAll('[role^="menuitem"]')); return it[it.length - 1] === a; });
    if (!lastIsFocused) bad("ArrowUp should put focus on the last item"); await p.keyboard.press("Escape");
  }
  // mouse: click opens, a click outside closes
  await btn.click(); await panelOf().waitFor({ timeout: 4000 }).catch(() => bad("a click did not open it"));
  await p.mouse.click(2, 2); await p.waitForTimeout(150); if ((await panelOf().count()) !== 0) bad("a click outside did not close it");
  results.push({ page: where, menu: name || `menu ${index}`, kind: isMenu ? "menu" : "dialog", ok: problems.length === 0, problems });
  console.log(`${problems.length ? "FAIL" : "PASS"}  ${where}: "${name}" (${isMenu ? "menu" : "panel"})${problems.length ? "\n      - " + problems.join("\n      - ") : ""}`);
}

(async () => {
  const srv = process.env.BASE ? { base: process.env.BASE, stop: async () => undefined } : await startServer(3496, "e2e-a11y-menus", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const visit = async (persona: string | null, url: string, width = 1200) => {
      const c = await browser.newContext({ viewport: { width, height: 900 }, locale: "en-IN" });
      if (persona) { const r = await (await c.request.post(srv.base + "/api/auth/demo", { data: { userId: persona } })).json(); if (!r.ok) throw new Error("sign-in failed " + persona); }
      const p = await c.newPage(); await p.goto(srv.base + url, { waitUntil: "networkidle" }); await p.waitForTimeout(1200); return p;
    };
    const run = async (where: string, persona: string | null, url: string, width = 1200) => {
      const p = await visit(persona, url, width);
      const n = await p.locator("button[aria-haspopup]:visible").count();
      if (n === 0) { results.push({ page: where, menu: "(none)", kind: "-", ok: false, problems: ["no dropdown found on this page"] }); console.log(`FAIL  ${where}: no dropdown found`); return; }
      for (let i = 0; i < n; i++) await checkMenu(p, where, p.locator("button[aria-haspopup]:visible").nth(i), i);
      await p.context().close();
    };
    // a live dish, so the vendor's own listing menus exist to be tested
    if (!process.env.BASE) {
      const oc = await browser.newContext(); await oc.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } }); const now = Date.now(), iso = (m: number) => new Date(m).toISOString();
      const mk = await (await oc.request.post(srv.base + "/api/vendor/listings", { data: { title: "Menu test panini", category: "Meals", diet: "Vegetarian", originalPrice: 300, rescuePrice: 150, qty: 5, outletId: "o_paris_1", preparedAt: iso(now - 600_000), windowStart: iso(now + 4 * 60_000), windowEnd: iso(now + 100 * 60_000), safeUntil: iso(now + 6 * 3600_000), safetyDeclaration: true } })).json();
      if (!mk.ok) throw new Error("listing failed: " + mk.error);
    }
    await run("customer Explore (header)", "u_priya", "/c");
    await run("customer order page", "u_priya", "/c/orders");
    await run("vendor Today (header + listing menus)", "u_paris", "/v");
    await run("vendor Past listings", "u_paris", "/v/past");
    await run("NGO donation feed", "u_joseph", "/n");
    await run("admin home (header)", "u_admin", "/admin");
    await run("admin reports (header + report actions)", "u_admin", "/admin/reports");
    await run("signed-out sign-in page (language)", null, "/signin?role=customer");
    await run("customer Explore on a phone", "u_priya", "/c", 390);
    const bad = results.filter((r) => !r.ok);
    fs.mkdirSync("test-results", { recursive: true });
    fs.writeFileSync(path.join("test-results", "a11y-menus.json"), JSON.stringify({ at: new Date().toISOString(), checked: results.length, failed: bad.length, results }, null, 1));
    console.log(`\n${results.length - bad.length}/${results.length} dropdowns pass every keyboard, ARIA and axe check`);
    if (bad.length) process.exitCode = 1;
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
})().catch((e) => { console.error(e); process.exit(1); });
