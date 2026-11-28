/**
 * A customer's alert ("wish"): kept on their own phone (so it works on every deployment and nothing about it is stored on our side), checked against live dishes
 * whenever they open the app. Two kinds: a search ("veg under ₹150 within 2 km", stored as the same page address Explore uses) and a price wait on one dish
 * ("tell me when it is ₹90 or less"). Everything read back from the phone or from a request is untrusted and cleaned here.
 */
export interface Wish {
  id: string; kind: "search" | "price"; label: string; createdAt: number;
  /** search: the Explore address (no leading ?) */ qs?: string;
  /** price: the dish and the price to wait for */ listingId?: string; targetPrice?: number;
}
export const MAX_WISHES = 12;
export const wishStorageKey = (uid: string) => `sap-wishes-${uid}`;

const SAFE_QS_KEYS = new Set(["q", "diet", "avoid", "cuisine", "category", "min", "max", "rating", "off", "open", "soon", "bag", "after", "by", "sort", "km", "hood", "lat", "lng"]);
/** keep only the Explore keys, with short values, so a stored or posted address cannot carry anything else */
export function cleanQs(raw: string): string {
  const out = new URLSearchParams();
  for (const [k, v] of new URLSearchParams(raw)) if (SAFE_QS_KEYS.has(k) && v.length <= 80) out.set(k, v);
  return out.toString();
}

export function cleanWish(x: unknown): Wish | null {
  if (!x || typeof x !== "object") return null;
  const w = x as Record<string, unknown>;
  const id = typeof w.id === "string" && /^[\w-]{1,40}$/.test(w.id) ? w.id : null;
  const label = typeof w.label === "string" ? w.label.trim().slice(0, 80) : "";
  const createdAt = typeof w.createdAt === "number" && Number.isFinite(w.createdAt) ? w.createdAt : 0;
  if (!id || !label) return null;
  if (w.kind === "search" && typeof w.qs === "string") {
    const qs = cleanQs(w.qs);
    return qs ? { id, kind: "search", label, createdAt, qs } : null;
  }
  if (w.kind === "price" && typeof w.listingId === "string" && /^[\w-]{1,60}$/.test(w.listingId) && typeof w.targetPrice === "number" && w.targetPrice >= 1 && w.targetPrice <= 5000) {
    return { id, kind: "price", label, createdAt, listingId: w.listingId, targetPrice: Math.round(w.targetPrice) };
  }
  return null;
}
/** only the first few are looked at: a huge posted list costs nothing extra */
export const cleanWishes = (raw: unknown): Wish[] => (Array.isArray(raw) ? raw.slice(0, MAX_WISHES * 2).map(cleanWish).filter((w): w is Wish => !!w).slice(0, MAX_WISHES) : []);
export const newWishId = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
