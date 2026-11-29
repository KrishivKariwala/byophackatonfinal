/**
 * Measures how smoothly the 3D Walking Street runs in real Chrome with the GPU on: frame times standing still and while walking down the street, draw calls, triangles and
 * texture memory, in the weather you ask for. Frame rate limits are off, so a frame's time is what it truly costs (a smooth 60 fps screen hides how close it is to the edge).
 * Needs a production build (npm run build). Run: npx tsx scripts/perf-street.ts [width] [height] [variant,variant]
 * A variant is an address suffix: "weather=rain", "weather=clear&quality=low", "weather=night&nopost=1" ... "" = as shipped (a clear day).
 */
import { chromium } from "playwright-core";
import { startServer } from "./lib/browser-harness";

const W = Number(process.argv[2]) || 1470, H = Number(process.argv[3]) || 956;
const variants = (process.argv[4] ?? "weather=clear,weather=rain,weather=night").split(",");
const pct = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };

async function main() {
  const srv = await startServer(3412, "perf-street", { VERCEL_ENV: "preview", WEATHER_DISABLE: "1" });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist", "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
  try {
    for (const v of variants) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: W < 700 ? 3 : 2, locale: "en-IN", isMobile: W < 700, hasTouch: W < 700 });
      const r = await ctx.request.post(srv.base + "/api/auth/demo", { data: { userId: "u_priya" } });
      if (!(await r.json()).ok) throw new Error("sign-in failed");
      const page = await ctx.newPage();
      const t0 = Date.now();
      await page.goto(`${srv.base}/c/street${v ? "?" + v : ""}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(`typeof window.__street === "function"`, null, { timeout: 90000 });
      const loadMs = Date.now() - t0;
      await page.waitForTimeout(Number(process.env.SETTLE) || 2500);
      await page.evaluate(`(function(){ var w = window; w.__rec = { long: [], phase: "idle", phases: { idle: [], walk: [], enter: [] } };
        new PerformanceObserver(function(l){ l.getEntries().forEach(function(e){ w.__rec.long.push(e.duration); }); }).observe({ type: "longtask" });
        var last = performance.now();
        function tick(now){ var d = now - last; last = now; w.__rec.phases[w.__rec.phase].push(d); requestAnimationFrame(tick); }
        requestAnimationFrame(tick); })()`);
      await page.waitForTimeout(5000); // standing still
      await page.evaluate(`window.__rec.phase = "walk"`);
      for (let i = 0; i < 70; i++) { // walking down the street while the pointer moves
        await page.evaluate(`(function(){ var el = document.querySelector("[data-testid=street-3d] [role=region]"); el.scrollTop = (el.scrollHeight - el.clientHeight) * (${i} / 70); })()`);
        await page.mouse.move(300 + (i * 17) % 800, 300 + (i * 11) % 400);
        await page.waitForTimeout(100);
      }
      // walking into the first restaurant: the street, the door and the kitchen coming up under it, all in one go
      await page.evaluate(`(function(){ var el = document.querySelector("[data-testid=street-3d] [role=region]"); el.scrollTop = 0; })()`);
      await page.waitForTimeout(Number(process.env.DWELL) || 4000); // (looking at the door for a moment: the kitchen is built ahead, under the street)
      await page.evaluate(`window.__rec.phases.enter = []; window.__rec.phase = "enter"`);
      const tEnter = Date.now();
      await page.getByTestId("street-3d").getByRole("button", { name: /^(Enter|Menu)$/ }).click();
      await page.getByRole("button", { name: "Animations off" }).waitFor({ state: "visible", timeout: 60000 });
      const enterMs = Date.now() - tEnter;
      await page.waitForTimeout(1500);
      await page.evaluate(`window.__rec.phase = "idle"`);
      const out = (await page.evaluate(`({ phases: window.__rec.phases, long: window.__rec.long, info: window.__street ? window.__street() : {} })`)) as { phases: Record<string, number[]>; long: number[]; info: Record<string, unknown> };
      console.log(`\n=== ${v || "as shipped"}   (${W}x${H}; first picture after ${(loadMs / 1000).toFixed(1)} s)`);
      console.log(`    ${out.info.calls} draw calls, ${(Number(out.info.triangles) / 1000).toFixed(0)}k triangles, ${out.info.textures} textures${out.info.quality ? ", " + JSON.stringify(out.info.quality) : ""}`);
      for (const ph of ["idle", "walk", "enter"]) {
        const a = out.phases[ph]; const sum = a.reduce((x, y) => x + y, 0);
        console.log(`    ${ph.padEnd(5)} ${(a.length / (sum / 1000)).toFixed(0).padStart(4)} fps | frame ms p50 ${pct(a, 0.5).toFixed(1)}, p95 ${pct(a, 0.95).toFixed(1)}, p99 ${pct(a, 0.99).toFixed(1)}, max ${Math.max(...a).toFixed(0)} | slower than 33 ms: ${a.filter((x) => x > 33).length}, than 50 ms: ${a.filter((x) => x > 50).length}`);
      }
      console.log(`    from tapping Enter to the kitchen on screen: ${(enterMs / 1000).toFixed(1)} s (the walk to the door itself takes 2.6 s)`);
      console.log(`    main-thread stalls over 50 ms: ${out.long.length}${out.long.length ? " (longest " + Math.max(...out.long).toFixed(0) + " ms)" : ""}`);
      await ctx.close();
    }
  } finally { await browser.close().catch(() => undefined); await srv.stop(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
