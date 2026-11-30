import "server-only";
import { now as clockNow } from "../store";
import { t } from "../core";
import { restaurantOf, shownName } from "../restaurant-name";
import { priorityOver } from "../p2/priority";
import { buildItems, type ExploreItem } from "./explore";
import { lookOf, outletArea, type Look } from "./look";
import { plainLogo, plainPhoto } from "./plain";
import type { DB } from "../types";

/**
 * A restaurant's page for a customer: one outlet of a restaurant, its live dishes grouped by kind, what has sold out, and its other outlets. Built from the same live
 * dishes as Explore. A restaurant that is hidden or not approved has no page.
 */
export interface MenuSection { id: string; /** a dish type id ("pizza") or a category ("cat:Bakery") */ kind: string; items: ExploreItem[] }
export interface SoldOut { id: string; title: string; diet: string; imageUrl?: string }
export interface RestaurantView {
  outletId: string; vendorId: string; name: string; plain: string; area: string; address: string; hours?: string; lat: number; lng: number; geo?: string; payAtPickup: boolean;
  rating: number | null; ratingCount: number; look: Look; logo?: string;
  siblings: { outletId: string; area: string; live: number }[];
  sections: MenuSection[]; soldOut: SoldOut[];
  stats: { dishes: number; units: number; bestDiscount: number; closesInMin: number | null };
}

export function restaurantView(db: DB, outletId: string, nowMs = clockNow(db)): RestaurantView | null {
  const outlet = db.outlets.find((o) => o.id === outletId);
  if (!outlet) return null;
  const vendor = db.vendors.find((v) => v.id === outlet.vendorId);
  if (!vendor || vendor.status !== "Approved" || vendor.hiddenByAdmin) return null;
  const plain = restaurantOf(outlet, vendor.businessName);
  const name = shownName(vendor, outlet);
  const look = lookOf(restaurantOf(outlet, name), name); // the same colour and look Explore gives this restaurant
  const display = name.replace(/\s*\(Demo\)\s*$/, "").trim();

  // live dishes of this outlet (the origin is the outlet itself: this page has no "from where" and shows no distances)
  const everyLive = buildItems(db, { lat: outlet.lat, lng: outlet.lng }, nowMs); // one pass for this outlet and its siblings (which outlet a dish belongs to does not depend on where it is measured from)
  const live = everyLive.filter((i) => i.outletId === outlet.id).sort((a, b) => t(a.windowStart) - t(b.windowStart) || a.title.localeCompare(b.title));
  const sections: MenuSection[] = [];
  const by = new Map<string, MenuSection>();
  for (const it of live) {
    const kind = it.x.dishTypes[0] ?? `cat:${it.category}`;
    let s = by.get(kind);
    if (!s) { s = { id: kind.replace(/[^\w]+/g, "-"), kind, items: [] }; by.set(kind, s); sections.push(s); }
    s.items.push(it);
  }
  // one visible mark of popularity only (the customer is not shown a restaurant's sales)
  for (const s of sections) s.items = s.items.map((i) => ({ ...i, x: { ...i.x, popularity: 0 } }));

  const soldOut: SoldOut[] = db.listings
    .filter((l) => l.outletId === outlet.id && l.status === "Sold Out" && t(l.windowEnd) > nowMs && !l.hiddenByAdmin && !l.donationOnly && priorityOver(db, l, nowMs) && !(l.publicVisibleAt && l.donationProcessedAt)) // never a dish that customers could not yet see (a charity took it inside its priority window)
    .map((l) => ({ id: l.id, title: l.title, diet: l.diet, imageUrl: l.imageUrl ?? plainPhoto(l.vendorId, l.title) }));

  const siblings = db.outlets.filter((o) => o.vendorId === vendor.id && restaurantOf(o, vendor.businessName) === plain)
    .map((o) => ({ outletId: o.id, area: outletArea(o), live: everyLive.filter((i) => i.outletId === o.id).length }));
  const open = live.filter((i) => i.x.isOpen);
  return {
    outletId: outlet.id, vendorId: vendor.id, name, plain: display, area: outletArea(outlet), address: outlet.address, hours: outlet.hours ?? vendor.operatingHours, lat: outlet.lat, lng: outlet.lng, geo: outlet.geo, payAtPickup: outlet.payAtPickup,
    rating: (vendor.ratingCount ?? 0) >= 1 && typeof vendor.ratingAvg === "number" ? vendor.ratingAvg : null, ratingCount: vendor.ratingCount ?? 0, look, logo: plainLogo(vendor.id),
    siblings, sections, soldOut,
    stats: { dishes: live.length, units: live.reduce((s, i) => s + i.qtyAvailable, 0), bestDiscount: Math.max(0, ...live.map((i) => i.x.discountPct)), closesInMin: open.length ? Math.min(...open.map((i) => i.x.closesInMin)) : null },
  };
}
