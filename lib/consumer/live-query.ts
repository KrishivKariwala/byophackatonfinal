/** The live list's address: page, entries per page, sort, search, diet. Client-safe (no server imports), so the filter form and the server page share it. */
export const PAGE_SIZES = [1, 10, 25, 50, 100] as const;
export const DEFAULT_PER = 10;
export const LIVE_SORTS = ["closing", "cheapest", "discount", "name", "restaurant"] as const;
export type LiveSort = (typeof LIVE_SORTS)[number];
export interface LiveQuery { page: number; per: number; sort: LiveSort; q: string; diet: "" | "Vegetarian" | "Non-vegetarian" }

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads the address and never trusts it: an odd page size, sort or page number falls back to a sensible one. */
export function parseLive(sp: Record<string, string | string[] | undefined>): LiveQuery {
  const per = Number(first(sp.per));
  const page = Math.floor(Number(first(sp.page)));
  const sort = first(sp.sort) as LiveSort, diet = first(sp.diet);
  return {
    page: Number.isFinite(page) && page >= 1 ? page : 1,
    per: (PAGE_SIZES as readonly number[]).includes(per) ? per : DEFAULT_PER,
    sort: (LIVE_SORTS as readonly string[]).includes(sort) ? sort : "closing",
    q: first(sp.q).replace(/\s+/g, " ").trim().slice(0, 60),
    diet: diet === "Vegetarian" || diet === "Non-vegetarian" ? diet : "",
  };
}

/** the address for a query, leaving out what is the default (so shared links stay short) */
export function liveHref(q: LiveQuery, over: Partial<LiveQuery> = {}): string {
  const m = { ...q, ...over }, u = new URLSearchParams();
  if (m.q) u.set("q", m.q);
  if (m.diet) u.set("diet", m.diet);
  if (m.sort !== "closing") u.set("sort", m.sort);
  if (m.per !== DEFAULT_PER) u.set("per", String(m.per));
  if (m.page > 1) u.set("page", String(m.page));
  const s = u.toString();
  return s ? `/c/live?${s}` : "/c/live";
}

