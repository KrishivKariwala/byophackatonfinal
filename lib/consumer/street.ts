import "server-only";
import { now as clockNow } from "../store";
import { t } from "../core";
import { KITCHEN_THEMES, RESTAURANT_THEME, kitchenEnabled, type DoorSpec } from "../kitchen-themes";
import { shownName } from "../restaurant-name";
import { buildItems, explore, relevance, type RestaurantGroup } from "./explore";
import { STOP_WORDS, tokens, readableOn } from "./taxonomy";
import { walkView } from "./walk";
import type { DB } from "../types";

/**
 * The Walking Street: the restaurants with their own look, as shopfronts along one street, the most ordered first (completed pickups in the last 30 days), three of them on a street of five plots (the other two plots stay empty until more restaurants have their kitchen).
 * A search builds a street of just the shops that have a matching dish today, and lists the other matching restaurants (no walk-in) beside it.
 */
export interface StreetShop {
  themeId: string; outletId: string; name: string; facade: string; facadeW: number; facadeH: number; brand: string; ink: string;
  /** the restaurant's own door from the vendor side: the shopfront picture's doorway, the two leaves, where the lights are */ door: DoorSpec;
  live: number; units: number; bestDiscount: number; matching: string[]; canWalk: boolean; open: boolean; rank: number;
}
export interface StreetView { shops: StreetShop[]; others: RestaurantGroup[]; q: string; total: number }
/** the street has five plots; only restaurants with a look of their own stand on it, the rest of the plots are empty */
export const STREET_PLOTS = 5;
export const STREET_MAX = STREET_PLOTS;

export async function streetView(db: DB, q: string, nowMs = clockNow(db)): Promise<StreetView> {
  const words = tokens(q).filter((w) => !STOP_WORDS.has(w));
  const shops: StreetShop[] = [];
  if (kitchenEnabled()) {
    const centre = { lat: 12.95, lng: 77.62 };
    const live = buildItems(db, centre, nowMs);
    // completed pickups in the last 30 days per restaurant name
    const picks = new Map<string, number>();
    const outletById = new Map(db.outlets.map((o) => [o.id, o]));
    const vendorById = new Map(db.vendors.map((v) => [v.id, v]));
    for (const r of db.reservations) {
      if (r.status !== "Picked up" || !r.pickedUpAt || nowMs - t(r.pickedUpAt) > 30 * 86_400_000) continue;
      const o = outletById.get(r.outletId), v = vendorById.get(r.vendorId); if (!o || !v) continue;
      const name = shownName(v, o).replace(/\s*\(Demo\)\s*$/, "").trim();
      picks.set(name, (picks.get(name) ?? 0) + 1);
    }
    for (const [name, themeId] of Object.entries(RESTAURANT_THEME)) {
      const theme = KITCHEN_THEMES[themeId];
      const mine = live.filter((i) => i.x.restaurantName.replace(/\s*\(Demo\)\s*$/, "").trim() === name);
      const matching = words.length ? mine.filter((i) => relevance(i, words) > 0) : mine;
      if (words.length && matching.length === 0) continue;
      // the outlet with the most matching dishes is where a visitor is sent
      const byOutlet = new Map<string, number>();
      for (const i of matching) byOutlet.set(i.outletId, (byOutlet.get(i.outletId) ?? 0) + 1);
      const outletId: string | undefined = [...byOutlet.entries()].sort((x, y) => y[1] - x[1])[0]?.[0]
        ?? db.outlets.find((o) => { const v = vendorById.get(o.vendorId); return v?.status === "Approved" && !v.hiddenByAdmin && shownName(v, o).replace(/\s*\(Demo\)\s*$/, "").trim() === name; })?.id;
      if (!outletId) continue;
      const w = walkView(db, outletId, nowMs);
      const here = matching.filter((i) => i.outletId === outletId);
      shops.push({
        themeId, outletId, name, facade: `${theme.door.dir}/facade.webp`, facadeW: theme.door.w, facadeH: theme.door.h, door: theme.door, brand: theme.colors.brand, ink: readableOn(theme.colors.brand),
        live: matching.length, units: matching.reduce((s, i) => s + i.qtyAvailable, 0), bestDiscount: Math.max(0, ...matching.map((i) => i.x.discountPct)), matching: here.slice(0, 3).map((i) => i.title),
        canWalk: !!w, // (every restaurant with a kitchen can be walked through, whether or not it has a dish listed today: the dishes are then shown dimmed)
        open: matching.some((i) => i.x.isOpen), rank: picks.get(name) ?? 0,
      });
    }
    shops.sort((a, b) => b.rank - a.rank || b.live - a.live || a.name.localeCompare(b.name));
  }
  const capped = shops.slice(0, STREET_MAX);
  // restaurants without a look of their own that have a match: listed beside the street (no walk-in), most relevant first
  let others: RestaurantGroup[] = [];
  if (words.length) {
    const r = await explore({ lat: 12.95, lng: 77.62, radiusKm: 25, q, limit: 120 });
    others = r.groups.filter((g) => !g.themed).slice(0, 12);
  }
  return { shops: capped, others, q: q.trim(), total: shops.length };
}
