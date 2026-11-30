import type { DB, Listing, Reservation } from "./types";

/**
 * What the vendor's Today page shows, worked out from the database every time the page is built (nothing is stored or printed once): the four tiles at the top, and the Past
 * listings page. Pure over a snapshot, so it is unit-tested and means the same on the demo store and on Postgres. "Today" is the Bengaluru day (midnight to midnight, IST).
 */
const DAY = 24 * 3600_000;
const IST = 5.5 * 3600_000;
const t = (s?: string) => (s ? Date.parse(s) : NaN);

/** the start of the Bengaluru day that `ms` falls in */
export const dayStartIst = (ms: number) => Math.floor((ms + IST) / DAY) * DAY - IST;

/** a listing that customers can reserve from right now (or from its pickup start): published, not paused, not sold out, window not over */
export const isLiveListing = (l: Pick<Listing, "status" | "windowEnd">, nowMs: number) => l.status === "Live" && t(l.windowEnd) > nowMs;

export function todayStats(db: DB, vendorId: string, inScope: (outletId: string) => boolean, nowMs: number) {
  const listings = db.listings.filter((l) => l.vendorId === vendorId && inScope(l.outletId));
  const live = listings.filter((l) => isLiveListing(l, nowMs));
  const res = db.reservations.filter((r) => r.vendorId === vendorId && inScope(r.outletId));
  const listingOf = new Map(db.listings.map((l) => [l.id, l]));
  // orders waiting to be picked up whose pickup window is open now or opens within the next 30 minutes
  const soon = res.filter((r) => {
    if (r.status !== "Reserved" && r.status !== "Ready") return false;
    const l = listingOf.get(r.listingId); if (!l) return false;
    return t(l.windowStart) - nowMs < 30 * 60_000 && t(l.windowEnd) > nowMs;
  });
  const from = dayStartIst(nowMs);
  const pickedToday = res.filter((r) => r.status === "Picked up" && r.pickedUpAt && t(r.pickedUpAt) >= from && t(r.pickedUpAt) <= nowMs);
  return {
    liveListings: live.length,
    unitsLeft: live.reduce((s, l) => s + l.qtyAvailable, 0),
    pickupsSoon: soon.length,
    collectedToday: pickedToday.reduce((s, r) => s + r.amount, 0),
    ordersToday: pickedToday.length,
    unitsToday: pickedToday.reduce((s, r) => s + r.qty, 0),
    pickedToday,
    live,
    from,
  };
}

// ---------------------------------------------------------------- past listings
export type PastFilter = "all" | "ended" | "soldout" | "paused" | "cancelled";
export const PAST_FILTERS: PastFilter[] = ["all", "ended", "soldout", "paused", "cancelled"];
export type PastRange = 7 | 30 | 90 | 0; // 0 = all time
export const parsePastRange = (v?: string | null): PastRange => (v === "7" ? 7 : v === "90" ? 90 : v === "all" ? 0 : 30);
export const parsePastFilter = (v?: string | null): PastFilter => ((PAST_FILTERS as string[]).includes(v ?? "") ? (v as PastFilter) : "all");
export const PAST_PAGE = 25;

export interface PastRow {
  listing: Listing;
  /** units handed over (picked up) */ sold: number;
  /** ₹ of the orders handed over */ collected: number;
  /** orders reserved but never collected (no-shows and cancellations) */ missed: number;
  /** units that went to a charity */ donated: number;
}

/** Every listing of this vendor that is not live any more (ended, sold out, paused, cancelled, draft), newest first, with what happened to it. */
export function pastListings(db: DB, vendorId: string, inScope: (outletId: string) => boolean, nowMs: number, o: { filter?: PastFilter; range?: PastRange; page?: number } = {}) {
  const filter = o.filter ?? "all", range = o.range ?? 30, page = Math.max(1, Math.floor(o.page ?? 1));
  const from = range ? nowMs - range * DAY : -Infinity;
  const statusOf = (l: Listing): PastFilter | "other" => (l.status === "Expired" || (l.status === "Live" && t(l.windowEnd) <= nowMs) ? "ended" : l.status === "Sold Out" ? "soldout" : l.status === "Paused" ? "paused" : l.status === "Cancelled" ? "cancelled" : "other");
  const mine = db.listings.filter((l) => l.vendorId === vendorId && inScope(l.outletId) && !isLiveListing(l, nowMs));
  const counts: Record<PastFilter, number> = { all: 0, ended: 0, soldout: 0, paused: 0, cancelled: 0 };
  const inRange = mine.filter((l) => t(l.windowEnd) >= from);
  for (const l of inRange) { counts.all++; const s = statusOf(l); if (s !== "other") counts[s]++; }
  const picked = filter === "all" ? inRange : inRange.filter((l) => statusOf(l) === filter);
  const sorted = [...picked].sort((a, b) => t(b.windowEnd) - t(a.windowEnd) || t(b.createdAt) - t(a.createdAt));
  const byListing = new Map<string, Reservation[]>();
  for (const r of db.reservations) { if (r.vendorId !== vendorId) continue; const a = byListing.get(r.listingId); if (a) a.push(r); else byListing.set(r.listingId, [r]); }
  const batchQty = new Map<string, number>();
  for (const b of db.donationBatches) if (b.vendorId === vendorId && b.status === "Collected") batchQty.set(b.listingId, (batchQty.get(b.listingId) ?? 0) + b.qty);
  const rows: PastRow[] = sorted.map((l) => {
    const rs = byListing.get(l.id) ?? [], got = rs.filter((r) => r.status === "Picked up");
    return { listing: l, sold: got.reduce((s, r) => s + r.qty, 0), collected: got.reduce((s, r) => s + r.amount, 0), missed: rs.filter((r) => r.status === "No-show" || r.status === "Cancelled").length, donated: batchQty.get(l.id) ?? 0 };
  });
  const totals = rows.reduce((s, r) => ({ sold: s.sold + r.sold, collected: s.collected + r.collected, donated: s.donated + r.donated }), { sold: 0, collected: 0, donated: 0 });
  const pages = Math.max(1, Math.ceil(rows.length / PAST_PAGE)), at = Math.min(page, pages);
  return { rows: rows.slice((at - 1) * PAST_PAGE, at * PAST_PAGE), total: rows.length, totals, counts, page: at, pages, filter, range, statusOf };
}
