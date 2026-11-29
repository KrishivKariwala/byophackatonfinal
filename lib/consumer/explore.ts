import "server-only";
import { readDb, now as clockNow } from "../store";
import { enrichListing, isCustomerVisible, type EnrichedListing } from "../services";
import { reliability } from "../reliability";
import { t } from "../core";
import { priceAt } from "../p2/markdown";
import { lookOf, outletArea } from "./look";
import { themedPhoto } from "./dishmatch";
import { plainLogo, plainPhoto } from "./plain";
import { inShowcase } from "./showcase";
import { restaurantOf } from "../restaurant-name";
import type { DB } from "../types";
import { CUISINES, DISH_TYPES, containsDairy, deriveTags, dietFlags, interpret, normalize, tokens, wordScore, STOP_WORDS, type Cuisine, type DietFlags } from "./taxonomy";

/**
 * The customer's "Explore": search, deep filters, sorting, and results grouped by restaurant. Customer side only: it reads the same live listings as the old
 * feed (`discover`) and adds what a food app needs on top (dish types, cuisines, open and closing times, the next price drop, how popular a restaurant is).
 */
export type Diet = keyof DietFlags;
export const SORTS = ["recommended", "soonest", "nearest", "cheapest", "rated", "popular", "discount"] as const;
export type Sort = (typeof SORTS)[number];

export interface ExploreParams {
  lat: number; lng: number; radiusKm: number;
  q?: string;
  diets?: Diet[];           // any of: veg, nonveg, egg, vegan (an item matches when it fits at least one chosen)
  avoid?: string[];         // allergens to avoid (an item that lists any of them is hidden)
  cuisines?: Cuisine[];
  minPrice?: number; maxPrice?: number;
  minRating?: number;
  openNow?: boolean; closingSoon?: boolean;
  after?: string; by?: string;  // pickup window, HH:MM (IST)
  minDiscount?: number;
  surpriseOnly?: boolean;
  category?: string;
  sort?: Sort;
  offset?: number; limit?: number;
}

export interface ExploreMeta {
  dishType?: string; dishTypes: string[]; cuisines: Cuisine[];
  discountPct: number;
  isOpen: boolean; closesInMin: number; opensInMin: number;
  nextDrop?: { atMs: number; price: number };
  popularity: number;       // completed pickups in the last 30 days, restaurant-wide
  restaurantKey: string; restaurantName: string; area: string;
  tile: string; tileInk: string; themed: boolean; /** the restaurant's logo (the two ordinary showcase restaurants) */ logo?: string;
  flags: DietFlags;
  rating: number | null;
}
export type ExploreItem = EnrichedListing & { x: ExploreMeta };

export interface RestaurantGroup {
  key: string; /** the outlet the card opens: the nearest one that has a dish today */ outletId: string; name: string; area: string; distanceKm?: number;
  /** every area the restaurant has a dish in today, the card's own area first (a restaurant with several outlets is ONE card) */ areas: string[];
  rating: number | null; ratingCount: number;
  tile: string; tileInk: string; themed: boolean; walkIn: boolean; logo?: string;
  popularity: number; bestDiscount: number; itemCount: number; unitsLeft: number;
  firstCloseMin: number | null;
  items: ExploreItem[];
}
export interface ExploreResult {
  items: ExploreItem[]; groups: RestaurantGroup[]; total: number; offset: number;
  facets: { cuisines: { id: Cuisine; count: number }[]; maxPrice: number };
  interpreted: { dishTypes: string[]; cuisines: Cuisine[] };
  fuzzy: boolean;
}

const DAY = 86_400_000;
const num = (v: number | undefined, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

/** completed pickups in the last 30 days per restaurant (the same restaurant name across a vendor's outlets counts together) */
function popularityByRestaurant(db: DB, nowMs: number): Map<string, number> {
  const out = new Map<string, number>();
  const outlet = new Map(db.outlets.map((o) => [o.id, o]));
  const vendor = new Map(db.vendors.map((v) => [v.id, v]));
  for (const r of db.reservations) {
    if (r.status !== "Picked up" || !r.pickedUpAt || nowMs - t(r.pickedUpAt) > 30 * DAY) continue;
    const o = outlet.get(r.outletId), v = vendor.get(r.vendorId);
    if (!o || !v) continue;
    const key = `${r.vendorId}:${restaurantOf(o, v.businessName)}`;
    out.set(key, (out.get(key) ?? 0) + 1);
  }
  return out;
}

function nextDrop(steps: DB["priceSteps"] | undefined, l: { originalPrice: number; rescuePrice: number }, nowMs: number): ExploreMeta["nextDrop"] {
  let best: ExploreMeta["nextDrop"];
  for (const s of steps ?? []) {
    if (s.appliedAt || t(s.effectiveAt) <= nowMs) continue;
    const price = priceAt(l.originalPrice, s.discountPct);
    if (price >= l.rescuePrice) continue;
    if (!best || t(s.effectiveAt) < best.atMs) best = { atMs: t(s.effectiveAt), price };
  }
  return best;
}

/** the same request inside the same second shares its work (the stock can only change in a committed write, which replaces the store object and so the cache) */
const CACHE = new WeakMap<object, { second: number; byOrigin: Map<string, ExploreItem[]> }>();
export function buildItems(db: DB, p: Pick<ExploreParams, "lat" | "lng">, nowMs = clockNow(db)): ExploreItem[] {
  const second = Math.floor(nowMs / 1000);
  let c = CACHE.get(db);
  if (!c || c.second !== second) { c = { second, byOrigin: new Map() }; CACHE.set(db, c); }
  const key = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`;
  let hit = c.byOrigin.get(key);
  if (!hit) { if (c.byOrigin.size > 40) c.byOrigin.clear(); hit = buildItemsUncached(db, p, nowMs); c.byOrigin.set(key, hit); }
  return hit;
}
function buildItemsUncached(db: DB, p: Pick<ExploreParams, "lat" | "lng">, nowMs: number): ExploreItem[] {
  const pop = popularityByRestaurant(db, nowMs);
  const stepsBy = new Map<string, DB["priceSteps"]>();
  for (const s of db.priceSteps) { if (s.appliedAt) continue; const l = stepsBy.get(s.listingId); if (l) l.push(s); else stepsBy.set(s.listingId, [s]); }
  const origin = { lat: p.lat, lng: p.lng };
  // the test version shows customers five restaurants only (see showcase.ts); the live site shows them all
  const vendorBy = new Map(db.vendors.map((v) => [v.id, v])), outletBy = new Map(db.outlets.map((o) => [o.id, o]));
  const shown = (l: DB["listings"][number]) => { const v = vendorBy.get(l.vendorId), o = outletBy.get(l.outletId); return !!v && !!o && inShowcase(v, o); };
  return db.listings.filter((l) => isCustomerVisible(db, l, nowMs) && shown(l)).map((l): ExploreItem => {
    const e = enrichListing(db, l, origin);
    const name = e.vendor.businessName;
    const rname = restaurantOf(e.outlet, db.vendors.find((v) => v.id === l.vendorId)!.businessName);
    const look = lookOf(restaurantOf(e.outlet, name), name);
    const tags = deriveTags(l.title, l.category, look.plain);
    const key = `${l.vendorId}:${rname}`;
    const start = t(l.windowStart), end = t(l.windowEnd);
    const rating = (e.vendor.ratingCount ?? 0) >= 1 && typeof e.vendor.ratingAvg === "number" ? e.vendor.ratingAvg : null;
    // a restaurant with its own look shows ITS photo of a signature dish (from the vendor side's kitchen) in place of a coloured tile
    const photo = !e.imageUrl && look.theme ? themedPhoto(look.theme, l.title, l.diet) : undefined;
    return {
      ...e,
      imageUrl: e.imageUrl ?? photo ?? plainPhoto(l.vendorId, l.title),
      x: {
        dishType: tags.dishTypes[0], dishTypes: tags.dishTypes, cuisines: tags.cuisines,
        discountPct: l.originalPrice > 0 ? Math.round((1 - l.rescuePrice / l.originalPrice) * 100) : 0,
        isOpen: start <= nowMs && nowMs < end,
        closesInMin: Math.max(0, Math.round((end - nowMs) / 60_000)),
        opensInMin: Math.max(0, Math.round((start - nowMs) / 60_000)),
        nextDrop: nextDrop(stepsBy.get(l.id), l, nowMs),
        popularity: pop.get(key) ?? 0,
        restaurantKey: key, restaurantName: name, area: outletArea(e.outlet),
        tile: look.tile, tileInk: look.ink, themed: !!look.theme, logo: plainLogo(l.vendorId),
        flags: dietFlags(l),
        rating,
      },
    };
  });
}

/** the words each dish can be found by, worked out once per dish (not once per typed word): title, restaurant and area, category, its dish types' names in every language, its cuisines */
const TYPE_TOKENS = new Map(DISH_TYPES.map((d) => [d.id, d.words.flatMap((w) => tokens(w))]));
const HAY = new WeakMap<ExploreItem, string[][]>();
function hayOf(it: ExploreItem): string[][] {
  let h = HAY.get(it);
  if (!h) {
    h = [tokens(it.title), tokens(`${it.x.restaurantName} ${it.x.area}`), tokens(it.category), it.x.dishTypes.flatMap((id) => TYPE_TOKENS.get(id) ?? []), it.x.cuisines.flatMap((c) => c.split("_"))];
    HAY.set(it, h);
  }
  return h;
}
const WEIGHT = [1.2, 1, 0.8, 1.1, 0.9];

/** relevance of one item to the typed words (0 = does not match); every word must match something */
export function relevance(it: ExploreItem, words: string[]): number {
  if (words.length === 0) return 1;
  const hay = hayOf(it);
  let total = 0;
  for (const w of words) {
    let best = 0;
    for (let g = 0; g < hay.length; g++) for (const h of hay[g]) { const sc = wordScore(w, h) * WEIGHT[g]; if (sc > best) best = sc; }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

function matches(it: ExploreItem, p: ExploreParams, skip?: "cuisine"): boolean {
  const f = it.x.flags;
  if (p.diets?.length && !p.diets.some((d) => f[d])) return false;
  if (p.avoid?.length && p.avoid.some((a) => it.allergens.includes(a) || (a === "Egg" && f.egg) || (a === "Milk" && containsDairy(it)))) return false; // also what the title gives away (an "Egg Puff" with no allergen entered)
  if (!skip && p.cuisines?.length && !p.cuisines.some((c) => it.x.cuisines.includes(c))) return false;
  if (p.category && it.category !== p.category) return false;
  if (p.minPrice && it.rescuePrice < p.minPrice) return false;
  if (p.maxPrice && it.rescuePrice > p.maxPrice) return false;
  if (p.minRating && !(it.x.rating !== null && it.x.rating >= p.minRating)) return false;
  if (p.openNow && !it.x.isOpen) return false;
  if (p.closingSoon && !(it.x.isOpen && it.x.closesInMin <= 45)) return false;
  if (p.minDiscount && it.x.discountPct < p.minDiscount) return false;
  if (p.surpriseOnly && !it.surpriseBag) return false;
  return true;
}

/** "22:30" as a real moment: the 22:30 (India time) nearest to now, from 6 hours back to 18 hours ahead, so a window that crosses midnight compares correctly */
function momentOf(hhmm: string, nowMs: number): number {
  const [h, m] = hhmm.split(":").map(Number);
  const IST = 330 * 60_000, DAYMS = 86_400_000;
  let at = Math.floor((nowMs + IST) / DAYMS) * DAYMS - IST + (h * 60 + m) * 60_000;
  if (at < nowMs - 6 * 3_600_000) at += DAYMS; else if (at > nowMs + 18 * 3_600_000) at -= DAYMS;
  return at;
}

/** the default order: what is open now, closing soon, close by, well liked and a good deal comes first */
function recommendedScore(it: ExploreItem, lowReliability: Set<string>, maxPop: number): number {
  const x = it.x;
  let s = 0;
  s += x.isOpen ? 3 : -1.5 + Math.max(0, 1.5 - x.opensInMin / 60);
  if (x.isOpen && x.closesInMin <= 45) s += 0.8;
  s += (x.popularity / Math.max(1, maxPop)) * 1.6;
  s += x.rating !== null ? (x.rating - 3) * 0.5 : 0;
  s += (x.discountPct / 100) * 1.4;
  s -= (it.distanceKm ?? 0) * 0.35;
  if (lowReliability.has(it.vendorId)) s -= 6;
  return s;
}

export async function explore(p: ExploreParams): Promise<ExploreResult> {
  const db = await readDb();
  const n = clockNow(db);
  const q = (p.q ?? "").trim();
  const interp = interpret(q);
  const words = tokens(q).filter((w) => !STOP_WORDS.has(w));
  const all = buildItems(db, p, n).filter((it) => (it.distanceKm ?? 0) <= p.radiusKm);
  const low = new Set(db.vendors.filter((v) => reliability(db, v, n).low).map((v) => v.id));
  const maxPop = Math.max(0, ...all.map((i) => i.x.popularity));

  // text first, then the pickup window, then everything else
  const rel = new Map<string, number>();
  let texted = all.filter((it) => { const r = relevance(it, words); if (r > 0) rel.set(it.id, r); return r > 0; });
  const afterAt = p.after ? momentOf(p.after, n) : 0, byAt = p.by ? momentOf(p.by, n) : 0;
  texted = texted.filter((it) => (!p.after || t(it.windowEnd) > afterAt) && (!p.by || t(it.windowStart) <= byAt));
  const base = texted.filter((it) => matches(it, p, "cuisine"));
  const counts = new Map<Cuisine, number>();
  for (const it of base) for (const c of it.x.cuisines) counts.set(c, (counts.get(c) ?? 0) + 1);
  const found = base.filter((it) => !p.cuisines?.length || p.cuisines.some((c) => it.x.cuisines.includes(c)));

  const sort: Sort = p.sort && (SORTS as readonly string[]).includes(p.sort) ? p.sort : "recommended";
  const dist = (i: ExploreItem) => i.distanceKm ?? 0;
  const byText = (a: ExploreItem, b: ExploreItem) => (rel.get(b.id) ?? 0) - (rel.get(a.id) ?? 0);
  const order: Record<Sort, (a: ExploreItem, b: ExploreItem) => number> = {
    recommended: (a, b) => (words.length ? byText(a, b) * 0.6 : 0) + (recommendedScore(b, low, maxPop) - recommendedScore(a, low, maxPop)),
    soonest: (a, b) => t(a.windowStart) - t(b.windowStart) || dist(a) - dist(b),
    nearest: (a, b) => dist(a) - dist(b) || t(a.windowStart) - t(b.windowStart),
    cheapest: (a, b) => a.rescuePrice - b.rescuePrice || dist(a) - dist(b),
    rated: (a, b) => (b.x.rating ?? 0) - (a.x.rating ?? 0) || b.x.popularity - a.x.popularity,
    popular: (a, b) => b.x.popularity - a.x.popularity || dist(a) - dist(b),
    discount: (a, b) => b.x.discountPct - a.x.discountPct || dist(a) - dist(b),
  };
  const sorted = [...found].sort((a, b) => order[sort](a, b) || a.id.localeCompare(b.id));

  // what leaves the server says how popular a restaurant is only roughly (0 none, 1 some, 2 many, 3 among the most ordered), never its exact sales
  const bucket = (pop: number) => (pop === 0 ? 0 : pop >= maxPop * 0.7 ? 3 : pop >= maxPop * 0.3 ? 2 : 1);
  const pubs = new Map<string, ExploreItem>();
  const pub = (it: ExploreItem): ExploreItem => { let c = pubs.get(it.id); if (!c) { c = { ...it, x: { ...it.x, popularity: bucket(it.x.popularity) } }; pubs.set(it.id, c); } return c; };
  const offset = Math.max(0, Math.floor(num(p.offset, 0)));
  const limit = Math.min(120, Math.max(1, Math.floor(num(p.limit, 60))));
  const page = sorted.slice(offset, offset + limit).map(pub);

  // restaurants in the order their first dish appears; a restaurant with several outlets is ONE group (its card opens the nearest outlet and says where else it has food)
  const groups: RestaurantGroup[] = [];
  const at = new Map<string, RestaurantGroup>();
  for (const it of sorted) {
    let g = at.get(it.x.restaurantKey);
    if (!g) {
      g = {
        key: it.x.restaurantKey, outletId: it.outletId, name: it.x.restaurantName, area: it.x.area, areas: [it.x.area], distanceKm: it.distanceKm,
        rating: it.x.rating, ratingCount: it.vendor.ratingCount ?? 0,
        tile: it.x.tile, tileInk: it.x.tileInk, themed: it.x.themed, walkIn: it.x.themed, logo: it.x.logo,
        popularity: bucket(it.x.popularity), bestDiscount: 0, itemCount: 0, unitsLeft: 0, firstCloseMin: null, items: [],
      };
      at.set(it.x.restaurantKey, g); groups.push(g);
    }
    if (!g.areas.includes(it.x.area)) g.areas.push(it.x.area);
    if (it.distanceKm !== undefined && (g.distanceKm === undefined || it.distanceKm < g.distanceKm - 1e-9)) { g.outletId = it.outletId; g.area = it.x.area; g.distanceKm = it.distanceKm; }
    g.itemCount++; g.unitsLeft += it.qtyAvailable; g.bestDiscount = Math.max(g.bestDiscount, it.x.discountPct);
    if (it.x.isOpen && (g.firstCloseMin === null || it.x.closesInMin < g.firstCloseMin)) g.firstCloseMin = it.x.closesInMin;
    if (g.items.length < 8) g.items.push(pub(it));
  }

  for (const g of groups) g.areas = [g.area, ...g.areas.filter((a) => a !== g.area)];
  // in the default order, the restaurants with their own walk-in come first (the test version's three main restaurants)
  if (sort === "recommended" && !words.length) groups.sort((a, b) => Number(b.themed) - Number(a.themed));

  // when nothing matched exactly, was it only because of the spelling? (a flag for the screen's "showing results for" line)
  const fuzzy = words.length > 0 && found.length > 0 && !found.some((it) => words.every((w) => normalize(`${it.title} ${it.x.restaurantName}`).includes(w)));
  return {
    items: page, groups, total: sorted.length, offset,
    facets: { cuisines: CUISINES.filter((c) => counts.has(c)).map((c) => ({ id: c, count: counts.get(c)! })).sort((a, b) => b.count - a.count), maxPrice: Math.max(0, ...texted.map((i) => i.rescuePrice)) },
    interpreted: { dishTypes: interp.dishTypes, cuisines: interp.cuisines },
    fuzzy,
  };
}

/** words to offer while typing: dish types and cuisines that exist in the feed right now, restaurants, and dish names */
export interface Suggestions { dishTypes: { id: string; count: number }[]; cuisines: { id: Cuisine; count: number }[]; restaurants: { name: string; count: number }[]; dishes: string[] }
export async function suggest(q: string, origin: { lat: number; lng: number }, radiusKm: number): Promise<Suggestions> {
  const db = await readDb();
  const items = buildItems(db, origin).filter((i) => (i.distanceKm ?? 0) <= radiusKm);
  const nq = normalize(q);
  const types = new Map<string, number>(), cu = new Map<Cuisine, number>(), rest = new Map<string, number>();
  const dishes = new Set<string>();
  for (const it of items) {
    for (const id of it.x.dishTypes) types.set(id, (types.get(id) ?? 0) + 1);
    for (const c of it.x.cuisines) cu.set(c, (cu.get(c) ?? 0) + 1);
    rest.set(it.x.restaurantName, (rest.get(it.x.restaurantName) ?? 0) + 1);
    if (nq && normalize(it.title).includes(nq)) dishes.add(it.title);
  }
  const typeWords = new Map(DISH_TYPES.map((d) => [d.id, d.words.map(normalize)]));
  const like = (words: string[]) => !nq || words.some((w) => w.startsWith(nq) || wordScore(nq, w) >= 1);
  return {
    dishTypes: [...types].filter(([id]) => like(typeWords.get(id) ?? [id])).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    cuisines: [...cu].filter(([id]) => like(id.split("_"))).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count).slice(0, 4),
    restaurants: [...rest].filter(([name]) => !nq || normalize(name).includes(nq) || wordScore(nq, normalize(name)) >= 1).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 4),
    dishes: [...dishes].slice(0, 4),
  };
}

export type WhyKey = "closing" | "nearest" | "deal" | "rated" | "taste" | "popular" | "opensSoon";
/** "Decide for me": one good pick from what the filters allow, with the honest reasons */
export async function decide(p: ExploreParams, customerId?: string, skip: string[] = []): Promise<{ pick: ExploreItem; why: WhyKey[] } | null> {
  const r0 = await explore({ ...p, sort: "recommended", limit: 120, offset: 0 });
  const r = { ...r0, items: r0.items.filter((i) => !skip.includes(i.id)) };
  if (r.items.length === 0) return null;
  const db = await readDb();
  const liked = new Map<string, number>();
  if (customerId) for (const res of db.reservations) if (res.customerId === customerId && res.status === "Picked up") { const l = db.listings.find((x) => x.id === res.listingId); if (l) liked.set(l.diet, (liked.get(l.diet) ?? 0) + 1); }
  const favDiet = [...liked].sort((a, b) => b[1] - a[1])[0]?.[0];
  const maxPop = Math.max(0, ...r.items.map((i) => i.x.popularity));
  const score = (it: ExploreItem) => (it.x.isOpen ? 4 : it.x.opensInMin <= 30 ? 1.5 : -3) + (favDiet && it.diet === favDiet ? 1.2 : 0) + (it.x.discountPct / 100) * 1.5 - (it.distanceKm ?? 0) * 0.5 + (it.x.rating !== null ? (it.x.rating - 3) * 0.6 : 0) + (it.x.popularity / Math.max(1, maxPop)) * 0.8;
  const pick = [...r.items].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))[0];
  const why: WhyKey[] = [];
  const nearestKm = Math.min(...r.items.map((i) => i.distanceKm ?? 99));
  if (!pick.x.isOpen) why.push("opensSoon");
  if (pick.x.isOpen && pick.x.closesInMin <= 45) why.push("closing");
  if ((pick.distanceKm ?? 99) <= nearestKm + 0.05 && (pick.distanceKm ?? 99) <= 2) why.push("nearest");
  if (pick.x.discountPct >= 50) why.push("deal");
  if (pick.x.rating !== null && pick.x.rating >= 4) why.push("rated");
  if (favDiet && pick.diet === favDiet) why.push("taste");
  if (maxPop > 0 && pick.x.popularity >= maxPop * 0.7) why.push("popular");
  return { pick, why: why.slice(0, 3) };
}
