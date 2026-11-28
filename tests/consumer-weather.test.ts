import { afterEach, describe, expect, it, vi } from "vitest";
process.env.VERCEL_ENV = "preview";
const w = await import("@/lib/consumer/weather");

const ist = (y: number, m: number, d: number, hh: number, mm = 0) => Date.UTC(y, m - 1, d, hh, mm) - 330 * 60_000;
const hmIst = (ms: number) => { const x = new Date(ms + 330 * 60_000); return x.getUTCHours() * 60 + x.getUTCMinutes(); };

describe("sky from the weather code", () => {
  it("maps the WMO codes", () => {
    expect(w.skyFromCode(0)).toBe("clear"); expect(w.skyFromCode(1)).toBe("clear");
    expect(w.skyFromCode(2)).toBe("cloudy"); expect(w.skyFromCode(3)).toBe("cloudy");
    expect(w.skyFromCode(45)).toBe("fog");
    for (const c of [51, 55, 61, 65, 80, 82]) expect(w.skyFromCode(c)).toBe("rain");
    for (const c of [95, 96, 99]) expect(w.skyFromCode(c)).toBe("storm");
  });
});

describe("day and night over Bangalore", () => {
  it("sunrise is about 6 am and sunset about 6 pm in November, and the year turns", () => {
    const nov = w.sunTimes(ist(2026, 11, 29, 12));
    expect(Math.abs(hmIst(nov.sunrise) - (6 * 60 + 17))).toBeLessThan(25);
    expect(Math.abs(hmIst(nov.sunset) - (17 * 60 + 52))).toBeLessThan(25);
    const jun = w.sunTimes(ist(2026, 6, 21, 12));
    expect(hmIst(jun.sunrise)).toBeLessThan(hmIst(nov.sunrise) + 1); // longer days in June: sunrise no later than in November
    expect(hmIst(jun.sunset)).toBeGreaterThan(hmIst(nov.sunset));
  });
  it("the same answer all day: sunrise and sunset belong to the India-time calendar day", () => {
    const a = w.sunTimes(ist(2026, 11, 29, 1)), b = w.sunTimes(ist(2026, 11, 29, 23));
    expect(Math.abs(a.sunrise - b.sunrise)).toBeLessThan(60_000);
  });
  it("light: night, dawn, day, dusk, night", () => {
    expect(w.lightAt(ist(2026, 11, 29, 2))).toBe("night");
    expect(w.lightAt(ist(2026, 11, 29, 6, 10))).toBe("dawn");
    expect(w.lightAt(ist(2026, 11, 29, 12))).toBe("day");
    expect(w.lightAt(ist(2026, 11, 29, 17, 40))).toBe("dusk");
    expect(w.lightAt(ist(2026, 11, 29, 21))).toBe("night");
  });
});

describe("current weather", () => {
  it("falls back to the time of day alone when the service cannot be reached", async () => {
    process.env.WEATHER_DISABLE = "1";
    const x = await w.currentWeather(ist(2026, 11, 29, 12));
    expect(x).toMatchObject({ sky: "clear", light: "day", source: "clock" });
  });
  it("shows a demo mood on a test deployment", async () => {
    expect(await w.currentWeather(ist(2026, 11, 29, 12), "rain")).toMatchObject({ sky: "rain", source: "demo" });
    expect(await w.currentWeather(ist(2026, 11, 29, 12), "night")).toMatchObject({ light: "night", source: "demo" });
    expect((await w.currentWeather(ist(2026, 11, 29, 12), "nonsense")).source).toBe("clock");
  });
  it("never shows a demo mood on the live site", async () => {
    process.env.VERCEL_ENV = "production"; (process.env as Record<string, string>).NODE_ENV = "production";
    expect((await w.currentWeather(ist(2026, 11, 29, 12), "rain")).source).not.toBe("demo");
    process.env.VERCEL_ENV = "preview";
  });
});

describe("the live reading", () => {
  const fresh = async () => { vi.resetModules(); delete process.env.WEATHER_DISABLE; return await import("../lib/consumer/weather"); };
  afterEach(() => { vi.unstubAllGlobals(); process.env.WEATHER_DISABLE = "1"; });
  it("uses the service's sky and temperature and asks only once in ten minutes", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ current: { weather_code: 63, temperature_2m: 23.6 } })));
    vi.stubGlobal("fetch", f);
    const m = await fresh(); const t0 = ist(2026, 11, 29, 12);
    expect(await m.currentWeather(t0)).toMatchObject({ sky: "rain", source: "live", tempC: 24 });
    await m.currentWeather(t0); expect(f).toHaveBeenCalledTimes(1);
    expect(String((f.mock.calls[0] as unknown[])[0])).toContain("latitude=12.9716"); // Bangalore's fixed place, nothing about the customer
  });
  it("when the service fails, falls back to the clock and does not ask again for a minute", async () => {
    const f = vi.fn(async () => { throw new Error("down"); });
    vi.stubGlobal("fetch", f);
    const m = await fresh(); const t0 = ist(2026, 11, 29, 19);
    expect(await m.currentWeather(t0)).toMatchObject({ sky: "clear", source: "clock" });
    await m.currentWeather(t0); await m.currentWeather(t0); expect(f).toHaveBeenCalledTimes(1);
  });
});
