import { buildItems, type ExploreItem } from "./explore";
import type { DB } from "../types";

/**
 * The customer's "Live listings" tab: every dish that can be picked up right now, as a plain paged list (no 3D, no map).
 * The address says everything (?page=2&per=50&sort=cheapest&q=bread&diet=Vegetarian), so a page can be shared and a refresh stays where it was.
 */
export * from "./live-query";
import type { LiveQuery, LiveSort } from "./live-query";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const same = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
const SORT: Record<LiveSort, (a: ExploreItem, b: ExploreItem) => number> = {
  closing: (a, b) => a.x.closesInMin - b.x.closesInMin,
  cheapest: (a, b) => a.rescuePrice - b.rescuePrice,
  discount: (a, b) => b.x.discountPct - a.x.discountPct,
  name: (a, b) => same(a.title, b.title),
  restaurant: (a, b) => same(a.x.restaurantName, b.x.restaurantName),
};

export interface LivePage {
  rows: ExploreItem[]; total: number; page: number; pages: number; per: number; from: number; to: number;
  /** all live dishes before the search and diet filter were applied */ all: number; restaurants: number; units: number;
}

/** One page of the live listings. A page number past the end shows the last page. */
export function liveListings(db: DB, q: LiveQuery, nowMs: number): LivePage {
  const everything = buildItems(db, { lat: 12.95, lng: 77.62 }, nowMs); // (the position only decides the distance, which this list does not show)
  const words = norm(q.q).split(" ").filter(Boolean);
  const hit = (it: ExploreItem) => {
    if (q.diet && it.diet !== q.diet) return false;
    if (!words.length) return true;
    const hay = norm(`${it.title} ${it.x.restaurantName} ${it.x.area} ${it.category}`);
    return words.every((w) => hay.includes(w));
  };
  const list = everything.filter(hit).sort((a, b) => SORT[q.sort](a, b) || same(a.title, b.title) || (a.id < b.id ? -1 : 1));
  const total = list.length, pages = Math.max(1, Math.ceil(total / q.per)), page = Math.min(q.page, pages);
  const start = (page - 1) * q.per;
  return {
    rows: list.slice(start, start + q.per), total, page, pages, per: q.per, from: total ? start + 1 : 0, to: Math.min(total, start + q.per),
    all: everything.length, restaurants: new Set(list.map((i) => i.x.restaurantKey)).size, units: list.reduce((s, i) => s + i.qtyAvailable, 0),
  };
}

/** the page numbers to show: the first, the last, and the ones near the current page, with a gap marker between */
export function pageWindow(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of [...keep].sort((a, b) => a - b)) { if (p - prev > 1) out.push("gap"); out.push(p); prev = p; }
  return out;
}
