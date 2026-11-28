import "server-only";
import { CATALOG } from "../i18n/catalog";
import type { KitchenTheme } from "../kitchen-themes";
import type { DB } from "../types";
import { normalize } from "./taxonomy";
import { restaurantView, type RestaurantView } from "./restaurant";
import type { ExploreItem } from "./explore";

/**
 * The walk-in for a customer: the restaurant's 3D kitchen, with the dishes that are on offer TODAY. A live listing is matched to one of the kitchen's signature
 * dishes by its name (in English, Hindi or Kannada, as the restaurant's own kitchen screen publishes them); live dishes that are not signature dishes are offered
 * in an "also today" list, and a signature dish that is not listed today simply is not on the walk.
 */
export interface WalkDish { index: number; item: ExploreItem }
export interface WalkView { view: RestaurantView; theme: KitchenTheme; dishes: WalkDish[]; extras: ExploreItem[] }

/** "&" and "and" are the same word; case and accents do not matter */
const norm = (x: string) => normalize(x.replace(/&/g, " and ")).replace(/\s+/g, " ").trim();
const NAMES = (theme: KitchenTheme) => theme.dishes.map((d) => (["en", "hi", "kn"] as const).map((l) => CATALOG[l][d.nameKey]).filter((x): x is string => !!x).map(norm));

/**
 * Which signature dish a listing title is, or -1: the title must CONTAIN the dish's full name (so a bare "Panini" or "Mozzarella wrap" never becomes a particular dish),
 * the longest name wins, and a vegetarian dish is never matched to a non-vegetarian listing or the other way round.
 */
export function matchDish(theme: KitchenTheme, title: string, diet?: string, names = NAMES(theme)): number {
  const nt = norm(title);
  if (nt.length < 3) return -1;
  let best = -1, len = 0;
  names.forEach((list, i) => {
    if (diet && (diet === "Vegetarian") !== theme.dishes[i].veg) return;
    for (const n of list) if (n.length >= 3 && nt.includes(n) && n.length > len) { best = i; len = n.length; }
  });
  return best;
}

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
