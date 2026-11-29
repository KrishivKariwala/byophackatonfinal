import { CATALOG } from "../i18n/catalog";
import type { KitchenTheme } from "../kitchen-themes";
import { normalize } from "./taxonomy";

/** "&" and "and" are the same word; case and accents do not matter */
const norm = (x: string) => normalize(x.replace(/&/g, " and ")).replace(/\s+/g, " ").trim();
export const NAMES = (theme: KitchenTheme) => theme.dishes.map((d) => (["en", "hi", "kn"] as const).map((l) => CATALOG[l][d.nameKey]).filter((x): x is string => !!x).map(norm));

/**
 * Which signature dish a listing title is, or -1: the title must CONTAIN the dish's full name (so a bare "Panini" or "Mozzarella wrap" never becomes a particular dish),
 * the longest name wins, and a vegetarian dish is never matched to a non-vegetarian listing or the other way round.
 */
export function matchDish(theme: KitchenTheme, title: string, diet?: string, names = namesOf(theme)): number {
  const nt = norm(title);
  if (nt.length < 3) return -1;
  let best = -1, len = 0;
  names.forEach((list, i) => {
    if (diet && (diet === "Vegetarian") !== theme.dishes[i].veg) return;
    for (const n of list) if (n.length >= 3 && nt.includes(n) && n.length > len) { best = i; len = n.length; }
  });
  return best;
}


const cache = new Map<string, string[][]>();
/** the names of a theme's dishes in every language, worked out once */
export const namesOf = (theme: KitchenTheme) => { let n = cache.get(theme.id); if (!n) { n = NAMES(theme); cache.set(theme.id, n); } return n; };
/** the restaurant's own photo of the dish a listing is, if the listing is one of its signature dishes (these photos come from the vendor side's kitchen) */
export function themedPhoto(theme: KitchenTheme, title: string, diet?: string): string | undefined {
  const i = matchDish(theme, title, diet);
  return i >= 0 ? theme.dishes[i].photos[0]?.src : undefined;
}
