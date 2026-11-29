/**
 * The charity ("Collect as NGO") side in real Chrome on a production build, phone and laptop: it starts at ZERO (no donations, priority offers, claims, receipts, delivery or
 * distribution records), the "Food you can take" choice (Any / Vegetarian only / Non-vegetarian only) filters the feed and sticks across a refresh, "Show all" and "Use my choice
 * again" work, and a donation made by a restaurant (one vegetarian, one non-vegetarian) appears, can be claimed, and shows its collection code.
 * Usage: npm run build && npx tsx scripts/e2e-ngo.ts
 */
import { chromium, type Browser } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const ok = (c: unknown, m: string) => { if (!c) throw new Error(m); console.log("PASS ", m); };
const iso = (t: number) => new Date(t).toISOString();

async function run(browser: Browser, base: string, kind: "phone" | "laptop", zeroOnly: boolean) {
  const phone = kind === "phone", tag = (m: string) => `[${kind}] ${m}`;
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: phone ? 3 : 1, isMobile: phone, hasTouch: phone, locale: "en-IN" });
  await ctx.request.post(base + "/api/auth/demo", { data: { userId: "u_joseph" } });
  const page = await ctx.newPage();
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const open = () => page.locator("#open-h").textContent();
  const n = async () => Number(((await open()) ?? "").match(/\((\d+)\)|(\d+)/)?.slice(1).find(Boolean) ?? -1);

  await page.goto(base + "/n", { waitUntil: "networkidle" });
  if (zeroOnly) {
    ok((await open())?.includes("0"), tag("nothing is available to claim"));
    ok(await page.getByText("Nothing open nearby", { exact: false }).count() + await page.locator("#open-h + p").count() > 0, tag("an empty message says so"));
    ok((await page.locator("#mine-h + p").count()) === 1 && (await page.locator("#mine-h ~ ul").count()) === 0, tag("no claims, no collections, no receipts"));
    const prio = page.locator("#prio-h"); if (await prio.count()) ok((await prio.textContent())?.includes("(0)"), tag("no priority offers"));
    // the choice works with nothing to show too, and sticks
    const sel = page.locator("select").first();
    for (const v of ["Non-vegetarian", "Vegetarian", "any"]) { await sel.selectOption(v); await page.waitForTimeout(900); ok((await sel.inputValue()) === v, tag(`"${v}" is kept after choosing it`)); }
    await page.goto(base + "/n/receipts", { waitUntil: "networkidle" });
    ok(!/DON-|DR-/.test(await page.locator("main").innerText()), tag("receipts page is empty"));
    ok(errors.length === 0, tag("no errors in the console: " + errors.join(" | ")));
    await ctx.close(); return;
  }
  const sel = page.locator("select").first();
  ok((await n()) === 2, tag("both donations (vegetarian and non-vegetarian) are in the feed"));
  await sel.selectOption("Non-vegetarian"); await page.waitForTimeout(1200);
  ok((await sel.inputValue()) === "Non-vegetarian" && (await n()) === 1, tag("'Non-vegetarian only' shows just the non-vegetarian donation"));
  ok(page.url().includes("diet=Non-vegetarian"), tag("...and the choice is in the page address, so it shows at once whatever the server does with the saved copy"));
  ok((await page.locator("main").innerText()).includes("Biryani") && !(await page.locator("#open-h ~ ul").innerText()).includes("Garden"), tag("...and it is the biryani"));
  ok(await page.getByText("1 offers hidden by this choice").count() > 0, tag("it says one offer is hidden"));
  await page.goto(base + "/n", { waitUntil: "networkidle" }); // (a browser refresh of the app lands on the front page, so open the page again)
  ok((await sel.inputValue()) === "Non-vegetarian" && (await n()) === 1, tag("the choice is still there after a refresh"));
  await page.getByRole("link", { name: "Show all" }).click(); await page.waitForURL(/all=1/); await page.waitForTimeout(1200);
  ok((await n()) === 2, tag("'Show all' brings both back"));
  await page.getByRole("link", { name: "Use my choice again" }).click(); await page.waitForURL((u) => !u.search.includes("all=1")); await page.waitForTimeout(1200);
  ok((await n()) === 1, tag("'Use my choice again' filters again"));
  await sel.selectOption("Vegetarian"); await page.waitForTimeout(1200);
  ok((await n()) === 1 && (await page.locator("#open-h ~ ul").innerText()).includes("Garden"), tag("'Vegetarian only' shows just the vegetarian donation"));
  await sel.selectOption("any"); await page.waitForTimeout(1200);
  ok((await n()) === 2, tag("'Any food' shows both"));
  await page.getByRole("button", { name: /Claim all/ }).first().click();
  await page.getByText("Show this collection code to the vendor:").first().waitFor({ timeout: 8000 });
  ok(/\d{4}/.test(await page.locator("#mine-h ~ ul").innerText()), tag("a claimed donation shows its 4-digit collection code"));
  // the tools on a claimed donation (More menu): schedule a pickup + volunteer, then release the claim so another charity can take it
  const mine = page.locator("#mine-h ~ ul li").first();
  await mine.scrollIntoViewIfNeeded();
  await mine.getByRole("button", { name: /More/ }).click();
  const box = await page.getByRole("menu").boundingBox(); const vh = page.viewportSize()!.height;
  ok(box && box.y >= 0 && box.y + box.height <= vh, tag(`the menu is fully on screen (${Math.round(box?.y ?? -1)}..${Math.round((box?.y ?? 0) + (box?.height ?? 0))} of ${vh})`));
  const items = await page.getByRole("menuitem").allInnerTexts(); console.log("      menu:", items.join(" | "));
  ok(items.length >= 2, tag("the More menu lists its tools"));
  await page.getByRole("menuitem", { name: /volunteer/i }).click();
  ok(await mine.locator("form, input").count() > 0, tag("'Pickup & volunteer' opens its form"));
  page.once("dialog", (d) => d.accept());
  await mine.getByRole("button", { name: /More/ }).click();
  await page.getByRole("menuitem", { name: /Release/i }).click();
  await page.waitForTimeout(1500);
  ok((await n()) === 2, tag("releasing the claim puts the donation back in the feed"));
  ok(await page.locator("#mine-h + p").count() === 1, tag("...and My claims is empty again"));
  ok(errors.length === 0, tag("no errors in the console: " + errors.join(" | ")));
  await ctx.close();
}

async function main() {
  const srv = await startServer(3451, "ngo-e2e", { VERCEL_ENV: "preview" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await run(browser, srv.base, "laptop", true); await run(browser, srv.base, "phone", true);
    // a restaurant donates one vegetarian and one non-vegetarian dish
    const vc = await browser.newContext(); await vc.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_paris" } });
    const t0 = Date.now();
    for (const [title, diet] of [["Garden bun box", "Vegetarian"], ["Biryani tray", "Non-vegetarian"]]) {
      const r = await (await vc.request.post(srv.base + "/api/vendor/listings", { data: { title, category: "Meals", diet, originalPrice: 300, rescuePrice: 150, qty: 6, outletId: "o_paris_1", preparedAt: iso(t0 - 600_000), windowStart: iso(t0 + 60_000), windowEnd: iso(t0 + 3 * 60_000), safeUntil: iso(t0 + 6 * 3_600_000), safetyDeclaration: true, donateRest: true } })).json();
      ok(r.ok, `restaurant lists ${title}: ${r.error ?? "ok"}`);
    }
    const c = await (await vc.request.post(srv.base + "/api/demo", { data: { action: "clock", minutes: 10 } })).json(); ok(c.ok, "clock moved ahead");
    await run(browser, srv.base, "laptop", false); // (it releases its claim at the end, so the same two donations are open again for the phone)
    await run(browser, srv.base, "phone", false);
    console.log("\nNGO e2e: all checks passed");
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
}
main().catch((e) => { console.error("FAIL", e.message ?? e); process.exit(1); });
