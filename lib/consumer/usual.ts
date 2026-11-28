import "server-only";
import { now as clockNow } from "../store";
import { creditQuote } from "../p2/credits";
import { completedPickups } from "../services";
import { RULES } from "../rules";
import { buildItems, type ExploreItem } from "./explore";
import { normalize } from "./taxonomy";
import type { DB, Profile } from "../types";

/**
 * "Reserve my usual" and "Order again": what a customer picked up before, matched to what the same restaurant has on today. The match is the same outlet and the same
 * dish name (the vendor lists a dish again each day as a new listing, so an id would never match).
 */
const CENTRE = { lat: 12.95, lng: 77.62 };
const key = (outletId: string, title: string) => `${outletId}|${normalize(title).replace(/\s+/g, " ").trim()}`;

export interface UsualView { title: string; restaurant: string; picks: number; item: ExploreItem | null; method: "online" | "pay_at_pickup"; credit: boolean }

/** how a one-tap reserve pays: pay-at-pickup only when this customer has earned it and the outlet takes it AND they chose it last time; otherwise online (the test checkout) */
export function oneTapMethod(db: DB, me: Profile, outletId: string): "online" | "pay_at_pickup" {
  const outlet = db.outlets.find((o) => o.id === outletId);
  if (!outlet?.payAtPickup || completedPickups(db, me.id) < RULES.PAY_AT_PICKUP_MIN_PICKUPS) return "online";
  const last = [...db.reservations].filter((r) => r.customerId === me.id && ["Reserved", "Ready", "Picked up"].includes(r.status)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  return last?.method === "pay_at_pickup" ? "pay_at_pickup" : "online";
}

export function usualFor(db: DB, me: Profile, nowMs = clockNow(db)): UsualView | null {
  const counts = new Map<string, { n: number; title: string; outletId: string; last: number }>();
  for (const r of db.reservations) {
    if (r.customerId !== me.id || r.status !== "Picked up") continue;
    const l = db.listings.find((x) => x.id === r.listingId); if (!l) continue;
    const k = key(r.outletId, l.title), c = counts.get(k);
    const at = Date.parse(r.pickedUpAt ?? r.createdAt);
    if (c) { c.n += 1; c.last = Math.max(c.last, at); } else counts.set(k, { n: 1, title: l.title, outletId: r.outletId, last: at });
  }
  if (!counts.size) return null;
  const live = new Map(buildItems(db, CENTRE, nowMs).map((i) => [key(i.outletId, i.title), i]));
  // the most picked dish that is on today (ties: the most recent)
  const best = [...counts.entries()].filter(([k]) => live.has(k)).sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last)[0];
  if (!best) return null;
  const item = live.get(best[0])!;
  return { title: best[1].title, restaurant: item.x.restaurantName.replace(/\s*\(Demo\)\s*$/, ""), picks: best[1].n, item, method: oneTapMethod(db, me, item.outletId), credit: creditQuote(db, me.id, 0, nowMs).balance > 0 };
}

/** for each of the customer's collected orders: today's listing of the same dish at the same outlet, if there is one with stock */
export function reorderTargets(db: DB, me: Profile, nowMs = clockNow(db)): Record<string, { listingId: string; price: number; left: number }> {
  const live = new Map(buildItems(db, CENTRE, nowMs).map((i) => [key(i.outletId, i.title), i]));
  const out: Record<string, { listingId: string; price: number; left: number }> = {};
  for (const r of db.reservations) {
    if (r.customerId !== me.id || r.status !== "Picked up") continue;
    const l = db.listings.find((x) => x.id === r.listingId); if (!l) continue;
    const it = live.get(key(r.outletId, l.title));
    if (it && it.qtyAvailable > 0) out[r.id] = { listingId: it.id, price: it.rescuePrice, left: it.qtyAvailable };
  }
  return out;
}
