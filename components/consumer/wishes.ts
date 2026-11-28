import { MAX_WISHES, cleanWish, cleanWishes, newWishId, wishStorageKey, type Wish } from "@/lib/consumer/wish";

/** the customer's alerts, kept on this phone under their own account id */
export const readWishes = (uid: string): Wish[] => { try { return cleanWishes(JSON.parse(localStorage.getItem(wishStorageKey(uid)) ?? "[]")); } catch { return []; } };
export const writeWishes = (uid: string, list: Wish[]) => { try { localStorage.setItem(wishStorageKey(uid), JSON.stringify(list.slice(0, MAX_WISHES))); } catch { /* private mode: alerts just are not kept */ } };
/** adds an alert after cleaning it exactly as it will be read back (so "same" and "saved" are always true); "bad" when nothing usable is left (an empty or over-long search) */
export function addWish(uid: string, w: Omit<Wish, "id" | "createdAt">): "added" | "full" | "same" | "bad" {
  const c = cleanWish({ ...w, id: "new", createdAt: 1 });
  if (!c) return "bad";
  const list = readWishes(uid);
  if (list.some((x) => x.kind === c.kind && x.qs === c.qs && x.listingId === c.listingId && x.targetPrice === c.targetPrice)) return "same";
  if (list.length >= MAX_WISHES) return "full";
  writeWishes(uid, [{ ...c, id: newWishId(), createdAt: Date.now() }, ...list]);
  return "added";
}
export const removeWish = (uid: string, id: string) => writeWishes(uid, readWishes(uid).filter((w) => w.id !== id));
