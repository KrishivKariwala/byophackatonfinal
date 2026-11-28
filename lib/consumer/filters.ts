import { NEIGHBOURHOODS, type Neighbourhood } from "../geo";
import { ALLERGENS, CUISINES, type Cuisine } from "./taxonomy";

/**
 * The customer's search and filter choices as one plain object. The same code turns it into the page address (so a search can be shared, the Back button
 * restores it, and a saved filter is just a stored address) and reads an address back into it, on the browser and on the server, with the same limits.
 */
export const DIETS = ["veg", "nonveg", "egg", "vegan"] as const;
export type DietChoice = (typeof DIETS)[number];
export const SORT_IDS = ["recommended", "soonest", "nearest", "cheapest", "rated", "popular", "discount"] as const;
export type SortId = (typeof SORT_IDS)[number];
export const VIEWS = ["restaurants", "dishes", "map"] as const;
export type ViewId = (typeof VIEWS)[number];
export const CATEGORY_IDS = ["Bakery", "Meals", "Snacks", "Desserts"] as const;

export interface FilterState {
  q: string;
  diets: DietChoice[]; avoid: string[]; cuisines: Cuisine[]; category: string;
  minPrice: number | null; maxPrice: number | null; minRating: number | null; minDiscount: number | null;
  openNow: boolean; closingSoon: boolean; surpriseOnly: boolean;
  after: string; by: string;
  sort: SortId; radius: number;
  hood: Neighbourhood | "gps"; gps: { lat: number; lng: number } | null;
  view: ViewId;
}
export const EMPTY_FILTERS: FilterState = {
  q: "", diets: [], avoid: [], cuisines: [], category: "", minPrice: null, maxPrice: null, minRating: null, minDiscount: null,
  openNow: false, closingSoon: false, surpriseOnly: false, after: "", by: "", sort: "recommended", radius: 5, hood: "Koramangala", gps: null, view: "restaurants",
};

const pickList = <T extends string>(raw: string | null, allowed: readonly T[]): T[] => (raw ? raw.split(",").filter((x): x is T => (allowed as readonly string[]).includes(x)) : []);
const numOr = (raw: string | null, lo: number, hi: number): number | null => { if (raw === null || raw === "") return null; const n = Number(raw); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
const hmOr = (raw: string | null) => (raw && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw) ? raw : "");

/** read an address back into choices; anything unknown or out of range is ignored */
export function fromSearchParams(u: URLSearchParams): FilterState {
  const f: FilterState = { ...EMPTY_FILTERS, diets: [], avoid: [], cuisines: [] };
  f.q = (u.get("q") ?? "").slice(0, 80);
  f.diets = pickList(u.get("diet"), DIETS);
  f.avoid = pickList(u.get("avoid"), ALLERGENS);
  f.cuisines = pickList(u.get("cuisine"), CUISINES);
  f.category = (CATEGORY_IDS as readonly string[]).includes(u.get("category") ?? "") ? (u.get("category") as string) : "";
  f.minPrice = numOr(u.get("min"), 0, 5000); f.maxPrice = numOr(u.get("max"), 0, 5000);
  if (f.minPrice !== null && f.maxPrice !== null && f.minPrice > f.maxPrice) [f.minPrice, f.maxPrice] = [f.maxPrice, f.minPrice]; // a reversed range means the same thing the other way round
  f.minRating = numOr(u.get("rating"), 0, 5); f.minDiscount = numOr(u.get("off"), 0, 90);
  f.openNow = u.get("open") === "1"; f.closingSoon = u.get("soon") === "1"; f.surpriseOnly = u.get("bag") === "1";
  f.after = hmOr(u.get("after")); f.by = hmOr(u.get("by"));
  const s = u.get("sort") ?? ""; f.sort = (SORT_IDS as readonly string[]).includes(s) ? (s as SortId) : "recommended";
  f.radius = numOr(u.get("km"), 0.5, 25) ?? 5;
  const h = u.get("hood") ?? "";
  if (h === "gps") {
    const lat = numOr(u.get("lat"), 12, 14), lng = numOr(u.get("lng"), 76.5, 78.5);
    if (lat !== null && lng !== null) { f.hood = "gps"; f.gps = { lat, lng }; }
  } else if (Object.hasOwn(NEIGHBOURHOODS, h)) f.hood = h as Neighbourhood;
  const v = u.get("view") ?? ""; f.view = (VIEWS as readonly string[]).includes(v) ? (v as ViewId) : "restaurants";
  return f;
}

/** choices to an address, leaving out everything that is still the default */
export function toSearchParams(f: FilterState): URLSearchParams {
  const u = new URLSearchParams();
  if (f.q.trim()) u.set("q", f.q.trim());
  if (f.diets.length) u.set("diet", f.diets.join(","));
  if (f.avoid.length) u.set("avoid", f.avoid.join(","));
  if (f.cuisines.length) u.set("cuisine", f.cuisines.join(","));
  if (f.category) u.set("category", f.category);
  if (f.minPrice !== null) u.set("min", String(f.minPrice));
  if (f.maxPrice !== null) u.set("max", String(f.maxPrice));
  if (f.minRating !== null) u.set("rating", String(f.minRating));
  if (f.minDiscount !== null) u.set("off", String(f.minDiscount));
  if (f.openNow) u.set("open", "1");
  if (f.closingSoon) u.set("soon", "1");
  if (f.surpriseOnly) u.set("bag", "1");
  if (f.after) u.set("after", f.after);
  if (f.by) u.set("by", f.by);
  if (f.sort !== "recommended") u.set("sort", f.sort);
  if (f.radius !== 5) u.set("km", String(f.radius));
  if (f.hood === "gps" && f.gps) { u.set("hood", "gps"); u.set("lat", f.gps.lat.toFixed(5)); u.set("lng", f.gps.lng.toFixed(5)); }
  else if (f.hood !== "Koramangala") u.set("hood", f.hood);
  if (f.view !== "restaurants") u.set("view", f.view);
  return u;
}

export const originOf = (f: FilterState): { lat: number; lng: number } => (f.hood === "gps" && f.gps ? f.gps : NEIGHBOURHOODS[f.hood === "gps" ? "Koramangala" : f.hood]);

/** how many filters are on (the number on the Filters button); the search words, view and sort do not count */
export function activeFilterCount(f: FilterState): number {
  return (f.diets.length ? 1 : 0) + (f.avoid.length ? 1 : 0) + (f.cuisines.length ? 1 : 0) + (f.category ? 1 : 0) + (f.minPrice !== null || f.maxPrice !== null ? 1 : 0) + (f.minRating !== null ? 1 : 0) + (f.minDiscount !== null ? 1 : 0)
    + (f.openNow ? 1 : 0) + (f.closingSoon ? 1 : 0) + (f.surpriseOnly ? 1 : 0) + (f.after || f.by ? 1 : 0) + (f.radius !== 5 ? 1 : 0);
}

/** one-tap moods: each sets a few filters, and shows as on while they all hold */
export interface Mood { id: string; set: (f: FilterState) => FilterState; on: (f: FilterState) => boolean; off: (f: FilterState) => FilterState }
export const MOODS: Mood[] = [
  { id: "hot", set: (f) => ({ ...f, openNow: true, category: "Meals" }), on: (f) => f.openNow && f.category === "Meals", off: (f) => ({ ...f, openNow: false, category: "" }) },
  { id: "sweet", set: (f) => ({ ...f, cuisines: ["desserts"] }), on: (f) => f.cuisines.length === 1 && f.cuisines[0] === "desserts", off: (f) => ({ ...f, cuisines: [] }) },
  { id: "veg", set: (f) => ({ ...f, diets: ["veg"] }), on: (f) => f.diets.length === 1 && f.diets[0] === "veg", off: (f) => ({ ...f, diets: [] }) },
  { id: "under150", set: (f) => ({ ...f, maxPrice: 150 }), on: (f) => f.maxPrice === 150, off: (f) => ({ ...f, maxPrice: null }) },
  { id: "walk", set: (f) => ({ ...f, radius: 1 }), on: (f) => f.radius === 1, off: (f) => ({ ...f, radius: 5 }) },
];
