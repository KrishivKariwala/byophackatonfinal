import "server-only";
import { now as clockNow } from "../store";
import { weeklyStreaks } from "../p1";
import { restaurantOf, shownName } from "../restaurant-name";
import { lookOf } from "./look";
import { buildItems } from "./explore";
import type { DB, Profile } from "../types";

/**
 * The rescue passport: a stamp for every restaurant a customer has collected food from, their weekly streak (gentle: it only ever counts up, a missed week takes nothing
 * away), restaurants worth stamping next, and what their neighbourhood rescued in the last 30 days (totals only, never who).
 */
export interface Stamp { name: string; outletId: string; tile: string; ink: string; orders: number; meals: number; lastMs: number }
export interface NextStamp { name: string; outletId: string; tile: string; ink: string; live: number }
export interface PassportView {
  meals: number; orders: number; stamps: Stamp[]; next: NextStamp[];
  streakWeeks: number; bestStreakWeeks: number; thisWeek: boolean;
  /** `others` is how many OTHER customers took part: the page shows numbers only when there are enough of them (see HOOD_MIN_OTHERS) */
  hood: { name: string; meals30: number; mine30: number; others: number };
}
/** a neighbourhood's numbers are shown only when at least this many other people took part, so nobody can work out one neighbour's rescues */
export const HOOD_MIN_OTHERS = 5;
const DAY = 86_400_000, WEEK = 7 * DAY, IST = 5.5 * 3_600_000;
const weekOf = (ms: number) => Math.floor((ms + IST + 3 * DAY) / WEEK); // weeks run Monday to Sunday, India time
const plain = (s: string) => s.replace(/\s*\(Demo\)\s*$/, "").trim();

export function passportFor(db: DB, me: Profile, nowMs = clockNow(db)): PassportView {
  const outlets = new Map(db.outlets.map((o) => [o.id, o])), vendors = new Map(db.vendors.map((v) => [v.id, v]));
  const picked = db.reservations.filter((r) => r.customerId === me.id && r.status === "Picked up");
  const by = new Map<string, Stamp>();
  const hoodCount = new Map<string, number>();
  for (const r of picked) {
    const o = outlets.get(r.outletId), v = vendors.get(r.vendorId); if (!o || !v) continue;
    // the name customers see everywhere else (Explore, the street), so a restaurant is one stamp and never also "next"
    const name = plain(shownName(v, o)), at = Date.parse(r.pickedUpAt ?? r.createdAt);
    const s = by.get(name);
    if (s) { s.orders += 1; s.meals += r.qty; if (at > s.lastMs) { s.lastMs = at; s.outletId = o.id; } }
    else { const l = lookOf(plain(restaurantOf(o, v.businessName)), v.businessName); by.set(name, { name, outletId: o.id, tile: l.tile, ink: l.ink, orders: 1, meals: r.qty, lastMs: at }); }
    hoodCount.set(o.neighbourhood, (hoodCount.get(o.neighbourhood) ?? 0) + 1);
  }
  const stamps = [...by.values()].sort((a, b) => b.lastMs - a.lastMs);
  const live = new Map<string, NextStamp>();
  for (const i of buildItems(db, { lat: 12.95, lng: 77.62 }, nowMs)) {
    const name = plain(i.x.restaurantName); if (by.has(name)) continue;
    const e = live.get(name); if (e) e.live += 1; else live.set(name, { name, outletId: i.outletId, tile: i.x.tile, ink: i.x.tileInk, live: 1 });
  }
  const next = [...live.values()].sort((a, b) => b.live - a.live || a.name.localeCompare(b.name)).slice(0, 3);
  const st = weeklyStreaks(picked.map((r) => Date.parse(r.pickedUpAt ?? r.createdAt)), nowMs);
  // the neighbourhood: where this customer collects most (else the app's default area); totals over everyone, in the last 30 days
  const home = [...hoodCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Koramangala";
  let meals30 = 0, mine30 = 0; const people = new Set<string>();
  for (const r of db.reservations) {
    if (r.status !== "Picked up" || !r.pickedUpAt) continue;
    const at = Date.parse(r.pickedUpAt); if (at > nowMs || nowMs - at > 30 * DAY) continue;
    if (outlets.get(r.outletId)?.neighbourhood !== home) continue;
    meals30 += r.qty; if (r.customerId === me.id) mine30 += r.qty; else people.add(r.customerId);
  }
  return {
    meals: picked.reduce((s, r) => s + r.qty, 0), orders: picked.length, stamps, next,
    streakWeeks: st.current, bestStreakWeeks: st.best, thisWeek: picked.some((r) => weekOf(Date.parse(r.pickedUpAt ?? r.createdAt)) === weekOf(nowMs)),
    hood: { name: home, meals30, mine30, others: people.size },
  };
}
