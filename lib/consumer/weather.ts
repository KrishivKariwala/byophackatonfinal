import "server-only";
import { kitchenEnabled } from "../kitchen-themes";

/**
 * The weather over the Walking Street: Bangalore's real sky and the time of day. The time of day is worked out by us from sunrise and sunset (no service needed).
 * Rain, cloud or sun comes from the free Open-Meteo service, asked from OUR server for Bangalore's fixed coordinates only (nothing about the customer leaves the
 * app) and remembered for 10 minutes. If the service does not answer, the street uses the time of day alone (an evening lane in the evening, plain day or night otherwise).
 * On test deployments a demo switch (?weather=rain|clear|cloudy|storm|night|dusk) shows every mood.
 */
export type Sky = "clear" | "cloudy" | "rain" | "storm" | "fog";
export type Light = "day" | "dusk" | "night" | "dawn";
export interface Weather { sky: Sky; light: Light; source: "live" | "clock" | "demo"; tempC?: number }

export const BANGALORE = { lat: 12.9716, lon: 77.5946 };
const IST = 330 * 60_000, DAY = 86_400_000;

/** WMO weather codes (the numbers Open-Meteo reports) to what the street shows */
export function skyFromCode(code: number): Sky {
  if (code >= 95) return "storm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code === 2 || code === 3 || (code >= 71 && code <= 77) || code === 85 || code === 86) return "cloudy";
  return "clear";
}

/** sunrise and sunset (ms) on the India-time calendar day of `ms`, for a place (the standard sunrise equation, good to a few minutes) */
export function sunTimes(ms: number, lat = BANGALORE.lat, lon = BANGALORE.lon): { sunrise: number; sunset: number } {
  const rad = Math.PI / 180;
  const noon = Math.floor((ms + IST) / DAY) * DAY - IST + 12 * 3_600_000;
  const jd = noon / DAY + 2440587.5;
  const n = Math.ceil(jd - 2451545.0 + 0.0008);
  const jStar = n - lon / 360; // places east of Greenwich have their noon earlier
  const M = (357.5291 + 0.98560028 * jStar) % 360;
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const lam = (M + C + 180 + 102.9372) % 360;
  const jTransit = 2451545.0 + jStar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lam * rad);
  const decl = Math.asin(Math.sin(lam * rad) * Math.sin(23.4397 * rad));
  const cosw = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl));
  const w = Math.acos(Math.max(-1, Math.min(1, cosw))) / rad;
  const toMs = (j: number) => (j - 2440587.5) * DAY;
  return { sunrise: toMs(jTransit - w / 360), sunset: toMs(jTransit + w / 360) };
}

/** day, the golden hour (dusk or dawn), or night, at a moment */
export function lightAt(ms: number): Light {
  const { sunrise, sunset } = sunTimes(ms);
  const m = 60_000;
  if (ms >= sunrise - 30 * m && ms < sunrise + 20 * m) return "dawn";
  if (ms >= sunset - 45 * m && ms < sunset + 30 * m) return "dusk";
  return ms >= sunrise && ms < sunset ? "day" : "night";
}

let cache: { at: number; sky: Sky; tempC?: number } | null = null;
let failedAt = 0; // a failed ask is not repeated for a minute, so a service that is down does not slow every page
async function liveSky(): Promise<{ sky: Sky; tempC?: number } | null> {
  if (process.env.WEATHER_DISABLE === "1") return null;
  if (cache && Date.now() - cache.at < 10 * 60_000) return cache;
  if (Date.now() - failedAt < 60_000) return null;
  const ctl = new AbortController(); const h = setTimeout(() => ctl.abort(), 2500); // covers the body too, not just the first byte
  try {
    const url = `${process.env.WEATHER_URL || "https://api.open-meteo.com/v1/forecast"}?latitude=${BANGALORE.lat}&longitude=${BANGALORE.lon}&current=weather_code,temperature_2m&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { signal: ctl.signal, cache: "no-store" });
    if (!res.ok) { failedAt = Date.now(); return null; }
    const j = (await res.json()) as { current?: { weather_code?: number; temperature_2m?: number } };
    if (typeof j.current?.weather_code !== "number") { failedAt = Date.now(); return null; }
    cache = { at: Date.now(), sky: skyFromCode(j.current.weather_code), tempC: typeof j.current.temperature_2m === "number" ? Math.round(j.current.temperature_2m) : undefined };
    return cache;
  } catch { failedAt = Date.now(); return null; }
  finally { clearTimeout(h); }
}

const DEMO: Record<string, { sky: Sky; light?: Light }> = { rain: { sky: "rain" }, storm: { sky: "storm" }, clear: { sky: "clear", light: "day" }, sunny: { sky: "clear", light: "day" }, cloudy: { sky: "cloudy" }, fog: { sky: "fog" }, night: { sky: "clear", light: "night" }, dusk: { sky: "clear", light: "dusk" }, dawn: { sky: "clear", light: "dawn" } };

export async function currentWeather(nowMs: number, demo?: string): Promise<Weather> {
  const d = demo && kitchenEnabled() ? DEMO[demo] : undefined;
  if (d) return { sky: d.sky, light: d.light ?? lightAt(nowMs), source: "demo" };
  const live = await liveSky();
  const light = lightAt(nowMs);
  return live ? { sky: live.sky, light, source: "live", tempC: live.tempC } : { sky: "clear", light, source: "clock" };
}
