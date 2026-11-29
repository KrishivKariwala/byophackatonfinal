import "server-only";
import type { KitchenTheme } from "../kitchen-themes";
import type { DB } from "../types";
import { restaurantView, type RestaurantView } from "./restaurant";
import type { ExploreItem } from "./explore";

/**
 * The walk-in for a customer: the restaurant's 3D kitchen, with the dishes that are on offer TODAY. A live listing is matched to one of the kitchen's signature
 * dishes by its name (in English, Hindi or Kannada, as the restaurant's own kitchen screen publishes them); live dishes that are not signature dishes are offered
 * in an "also today" list, and a signature dish that is not listed today simply is not on the walk.
 */
export interface WalkDish { index: number; item: ExploreItem }
export interface WalkView { view: RestaurantView; theme: KitchenTheme; dishes: WalkDish[]; extras: ExploreItem[] }

import { matchDish, NAMES } from "./dishmatch";
export { matchDish };

export function walkView(db: DB, outletId: string, nowMs?: number): WalkView | null {
  const view = restaurantView(db, outletId, nowMs);
  const theme = view?.look.theme;
  if (!view || !theme) return null;
  const names = NAMES(theme);
  const used = new Set<number>(), dishes: WalkDish[] = [], extras: ExploreItem[] = [];
  for (const it of view.sections.flatMap((s) => s.items)) {
    const i = matchDish(theme, it.title, it.diet, names);
    if (i >= 0 && !used.has(i)) { used.add(i); dishes.push({ index: i, item: it }); } else extras.push(it);
  }
  dishes.sort((a, b) => a.index - b.index);
  return { view, theme, dishes, extras };
}
