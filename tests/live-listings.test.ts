import { describe, expect, it } from "vitest";
import { DEFAULT_PER, PAGE_SIZES, liveHref, liveListings, pageWindow, parseLive } from "@/lib/consumer/live";
import { buildSeed } from "@/lib/seed";
import { isCustomerVisible } from "@/lib/services";
import type { DB } from "@/lib/types";

const NOW = Date.now();
const db = () => buildSeed(NOW) as DB;
const q = (o: Record<string, string> = {}) => parseLive(o);

describe("the address is read safely", () => {
  it("defaults, and never trusts an odd value", () => {
    expect(q()).toEqual({ page: 1, per: DEFAULT_PER, sort: "closing", q: "", diet: "" });
    expect(q({ per: "7", page: "-3", sort: "drop table", diet: "x" })).toEqual({ page: 1, per: 10, sort: "closing", q: "", diet: "" });
    expect(q({ per: "100", page: "3", sort: "cheapest", diet: "Vegetarian", q: "  hot   bread " })).toEqual({ page: 3, per: 100, sort: "cheapest", q: "hot bread", diet: "Vegetarian" });
    expect(q({ page: "2.9" }).page).toBe(2); expect(q({ page: "abc" }).page).toBe(1); expect(q({ q: "x".repeat(500) }).q).toHaveLength(60);
  });
  it("offers 1, 10, 25, 50 and 100 entries a page", () => { expect([...PAGE_SIZES]).toEqual([1, 10, 25, 50, 100]); });
  it("links drop the defaults and round-trip", () => {
    expect(liveHref(q())).toBe("/c/live");
    const m = q({ per: "50", page: "2", sort: "name", q: "pizza", diet: "Non-vegetarian" });
    expect(liveHref(m)).toBe("/c/live?q=pizza&diet=Non-vegetarian&sort=name&per=50&page=2");
    expect(parseLive(Object.fromEntries(new URL("http://x" + liveHref(m)).searchParams))).toEqual(m);
    expect(liveHref(m, { page: 1 })).not.toContain("page=");
  });
  it("shows the first, last and nearby page numbers with gaps", () => {
    expect(pageWindow(1, 1)).toEqual([1]); expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(5, 10)).toEqual([1, "gap", 4, 5, 6, "gap", 10]); expect(pageWindow(1, 10)).toEqual([1, 2, "gap", 10]); expect(pageWindow(10, 10)).toEqual([1, "gap", 9, 10]);
  });
});

describe("the live list", () => {
  it("lists exactly what customers can reserve right now, and no more", () => {
    const d = db(); const want = d.listings.filter((l) => isCustomerVisible(d, l, NOW));
    const r = liveListings(d, q({ per: "100" }), NOW);
    expect(want.length).toBeGreaterThan(3);
    expect(r.total).toBe(want.length); expect(r.rows.map((x) => x.id).sort()).toEqual(want.map((l) => l.id).sort());
    expect(r.rows.every((x) => x.qtyAvailable > 0 && x.status === "Live")).toBe(true);
  });
  it("pages add up: every dish appears once whatever the page size, and the numbers on the screen are right", () => {
    const d = db(); const all = liveListings(d, q({ per: "100" }), NOW).rows.map((x) => x.id);
    for (const per of [1, 10, 25]) {
      const seen: string[] = []; let pages = 1;
      for (let p = 1; p <= pages; p++) { const r = liveListings(d, q({ per: String(per), page: String(p) }), NOW); pages = r.pages; seen.push(...r.rows.map((x) => x.id)); expect(r.rows.length).toBeLessThanOrEqual(per); if (p < pages) expect(r.rows).toHaveLength(per); }
      expect(seen.sort()).toEqual([...all].sort()); expect(pages).toBe(Math.ceil(all.length / per));
    }
    const r = liveListings(d, q({ per: "10", page: "2" }), NOW);
    expect(r).toMatchObject({ page: 2, from: 11, to: Math.min(20, all.length) });
    expect(liveListings(d, q({ per: "1" }), NOW)).toMatchObject({ from: 1, to: 1, pages: all.length });
  });
  it("a page past the end shows the last page", () => {
    const d = db(); const r = liveListings(d, q({ per: "10", page: "999" }), NOW);
    expect(r.page).toBe(r.pages); expect(r.rows.length).toBeGreaterThan(0);
  });
  it("sorts: soonest closing, cheapest, biggest discount, A to Z", () => {
    const d = db(); const rows = (sort: string) => liveListings(d, q({ per: "100", sort }), NOW).rows;
    const nondec = (xs: number[]) => xs.every((v, i) => i === 0 || xs[i - 1] <= v);
    expect(nondec(rows("closing").map((x) => x.x.closesInMin))).toBe(true);
    expect(nondec(rows("cheapest").map((x) => x.rescuePrice))).toBe(true);
    expect(nondec(rows("discount").map((x) => -x.x.discountPct))).toBe(true);
    const names = rows("name").map((x) => x.title.toLowerCase()); expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
  });
  it("search finds by dish, restaurant or area (all words), diet filters, and both can come back empty", () => {
    const d = db(); const first = liveListings(d, q({ per: "100" }), NOW).rows[0];
    const word = first.title.split(" ")[0];
    expect(liveListings(d, q({ q: word, per: "100" }), NOW).rows.some((x) => x.id === first.id)).toBe(true);
    expect(liveListings(d, q({ q: first.x.restaurantName.split(" ")[0], per: "100" }), NOW).rows.some((x) => x.id === first.id)).toBe(true);
    expect(liveListings(d, q({ q: "zzzzqqq" }), NOW)).toMatchObject({ total: 0, rows: [], pages: 1, from: 0, to: 0 });
    const veg = liveListings(d, q({ diet: "Vegetarian", per: "100" }), NOW).rows; expect(veg.length).toBeGreaterThan(0); expect(veg.every((x) => x.diet === "Vegetarian")).toBe(true);
    const non = liveListings(d, q({ diet: "Non-vegetarian", per: "100" }), NOW); expect(non.rows.every((x) => x.diet === "Non-vegetarian")).toBe(true);
    expect(veg.length + non.total).toBe(liveListings(d, q({ per: "100" }), NOW).total);
  });
  it("a sold-out or cancelled dish disappears from the list", () => {
    const d = db(); const l = liveListings(d, q({ per: "100" }), NOW).rows[0];
    const after = structuredClone(d); // (a committed write replaces the whole store object, which is what the per-second cache is keyed by)
    after.listings.find((x) => x.id === l.id)!.qtyAvailable = 0;
    expect(liveListings(after, q({ per: "100" }), NOW).rows.some((x) => x.id === l.id)).toBe(false);
    after.listings.find((x) => x.id === l.id)!.qtyAvailable = 3; after.listings.find((x) => x.id === l.id)!.status = "Cancelled";
    expect(liveListings(structuredClone(after), q({ per: "100" }), NOW).rows.some((x) => x.id === l.id)).toBe(false);
  });
});
