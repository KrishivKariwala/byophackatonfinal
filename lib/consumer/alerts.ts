import "server-only";
import { now as clockNow } from "../store";
import { isCustomerVisible } from "../services";
import { explore, buildItems } from "./explore";
import { fromSearchParams, originOf } from "./filters";
import type { Wish } from "./wish";
import type { DB, Profile } from "../types";

/**
 * Checks a customer's alerts against what is on offer right now. The alerts themselves live on the customer's phone (see wish.ts): the phone sends them, this answers.
 * Nothing is stored here, and a customer can only ever see dishes that anyone can see on Explore.
 */
export interface WishHit { id: string; title: string; restaurant: string; price: number; left: number }
export interface WishResult { id: string; matched: number; hits: WishHit[]; price?: { now: number; target: number; live: boolean; nextDrop?: { price: number; atMs: number } } }
export interface AlertsView { wishes: WishResult[]; follows: { vendorId: string; name: string; live: number }[]; total: number }

const hit = (i: { id: string; title: string; rescuePrice: number; qtyAvailable: number; x: { restaurantName: string } }): WishHit => ({ id: i.id, title: i.title, restaurant: i.x.restaurantName.replace(/\s*\(Demo\)\s*$/, ""), price: i.rescuePrice, left: i.qtyAvailable });

/** the places a customer follows that have food on right now, counting only dishes anyone could see on Explore (approved, not hidden, in stock, in the open) */
export function liveFollows(db: DB, me: Profile, nowMs = clockNow(db)): AlertsView["follows"] {
  const mine = new Set(db.follows.filter((f) => f.customerId === me.id).map((f) => f.vendorId));
  const out: AlertsView["follows"] = [];
  for (const v of db.vendors) {
    if (!mine.has(v.id)) continue;
    const live = db.listings.filter((l) => l.vendorId === v.id && isCustomerVisible(db, l, nowMs)).length;
    if (live > 0) out.push({ vendorId: v.id, name: v.businessName.replace(/\s*\(Demo\)\s*$/, ""), live });
  }
  return out;
}

export async function evaluateWishes(db: DB, me: Profile, wishes: Wish[], nowMs = clockNow(db)): Promise<AlertsView> {
  const out: WishResult[] = [];
  for (const w of wishes) {
    if (w.kind === "price" && w.listingId && w.targetPrice) {
      const it = buildItems(db, { lat: 12.95, lng: 77.62 }, nowMs).find((i) => i.id === w.listingId);
      if (!it) { out.push({ id: w.id, matched: 0, hits: [], price: { now: 0, target: w.targetPrice, live: false } }); continue; }
      const ok = it.rescuePrice <= w.targetPrice;
      out.push({ id: w.id, matched: ok ? 1 : 0, hits: ok ? [hit(it)] : [], price: { now: it.rescuePrice, target: w.targetPrice, live: true, nextDrop: it.x.nextDrop } });
    } else if (w.kind === "search" && w.qs) {
      const f = fromSearchParams(new URLSearchParams(w.qs));
      const o = originOf(f);
      const r = await explore({
        lat: o.lat, lng: o.lng, radiusKm: f.radius, q: f.q || undefined, diets: f.diets.length ? f.diets : undefined, avoid: f.avoid.length ? f.avoid : undefined, cuisines: f.cuisines.length ? f.cuisines : undefined,
        minPrice: f.minPrice ?? undefined, maxPrice: f.maxPrice ?? undefined, minRating: f.minRating ?? undefined, minDiscount: f.minDiscount ?? undefined, openNow: f.openNow || undefined,
        closingSoon: f.closingSoon || undefined, surpriseOnly: f.surpriseOnly || undefined, after: f.after || undefined, by: f.by || undefined, category: f.category || undefined, sort: f.sort, limit: 4,
      });
      out.push({ id: w.id, matched: r.total, hits: r.items.slice(0, 3).map(hit) });
    }
  }
  const fl = liveFollows(db, me, nowMs);
  return { wishes: out, follows: fl, total: out.filter((x) => x.matched > 0).length + fl.length };
}
