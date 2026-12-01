import { KITCHEN_THEMES, RESTAURANT_THEME, showcaseOnly } from "../kitchen-themes";
import { demoId } from "../demo-id";
import { restaurantOf, shownName } from "../restaurant-name";
import { readableOn, tileColour } from "./taxonomy";
import { artOf } from "../../components/consumer/street/scene/art";
import { plainLogo } from "./plain";
import type { ExploreItem } from "./explore";
import type { DB, Outlet, Vendor } from "../types";

/**
 * The customer side of the TEST version shows five restaurants, not the whole demo list: the three that have their own look and 3D kitchen come first (Paris Panini,
 * Smash Guys, The Pizza Bakery), then two ordinary ones, plus any restaurant an admin has since approved. Everything a customer can browse (Explore, search, the Street, "Decide for me", alerts) is limited to these
 * five. The other demo restaurants are untouched for vendors, charities and admins: this only hides them from customers, and only where the 3D kitchens are on
 * (never on the live site).
 */
export const SHOWCASE_PLAIN = ["v_1", "v_2"]; // Crumb & Co. Bakery and Masala Lane Kitchen: the two ordinary restaurants with the most to look at

const plainName = (s: string) => s.replace(/\s*\(Demo\)\s*$/, "").trim();

/** may a customer see this restaurant? (always on the live site; five restaurants on the test version) */
export function inShowcase(vendor: Pick<Vendor, "id" | "businessName">, outlet: Pick<Outlet, "id" | "name" | "address">): boolean {
  if (!showcaseOnly()) return true;
  return plainName(restaurantOf(outlet, vendor.businessName)) in RESTAURANT_THEME || SHOWCASE_PLAIN.some((id) => demoId(id) === vendor.id) || !SEEDED_PLAIN_OUTLETS().has(outlet.id);
}
/** the ready-made demo outlets that are left out. Anything else (a restaurant someone registered or added, and an admin approved) is shown. */
let seeded: { ids: Set<string>; first: string } | undefined;
function SEEDED_PLAIN_OUTLETS(): Set<string> {
  const first = demoId("o_1"); // (the ids differ between the two stores)
  if (seeded?.first !== first) seeded = { first, ids: new Set([...Array.from({ length: 30 }, (_, i) => demoId(`o_${i + 1}`)), demoId("o_1b")]) };
  return seeded.ids;
}

/** one of the five restaurants as the top of Explore shows it: whether or not it has any dish listed today */
export interface FeaturedRestaurant {
  key: string; outletId: string; name: string; area: string; tagline?: string; themed: boolean;
  brand: string; ink: string; /** a simple logo (the two ordinary restaurants) */ logo?: string;
  /** the restaurant's own shopfront picture (from its kitchen), a small copy for the card, and where to centre it when cropped */ facade?: string; card?: string; focus?: string;
  live: number; units: number; bestDiscount: number; outlets: number;
}

export function featuredRestaurants(db: DB, items: ExploreItem[]): FeaturedRestaurant[] {
  if (!showcaseOnly()) return [];
  const vendors = new Map(db.vendors.map((v) => [v.id, v]));
  const out: FeaturedRestaurant[] = [];
  const pick = (mine: Outlet[]): Outlet | undefined => {
    const count = (o: Outlet) => items.filter((i) => i.outletId === o.id).length;
    return [...mine].sort((a, b) => count(b) - count(a))[0];
  };
  const stat = (o: Outlet) => { const here = items.filter((i) => i.outletId === o.id); return { live: here.length, units: here.reduce((s, i) => s + i.qtyAvailable, 0), bestDiscount: Math.max(0, ...here.map((i) => i.x.discountPct)) }; };
  for (const [name, themeId] of Object.entries(RESTAURANT_THEME)) {
    const theme = KITCHEN_THEMES[themeId];
    const mine = db.outlets.filter((o) => { const v = vendors.get(o.vendorId); return v?.status === "Approved" && !v.hiddenByAdmin && plainName(shownName(v, o)) === name; });
    const o = pick(mine); if (!o) continue;
    out.push({ key: themeId, outletId: o.id, name, area: o.name?.includes(" · ") ? o.name.split(" · ").slice(1).join(" · ") : o.neighbourhood, tagline: theme.tagline, themed: true, brand: theme.colors.brand, ink: readableOn(theme.colors.brand), facade: `${theme.door.dir}/facade.webp`, card: `${theme.door.dir}/facade-card.webp`, focus: artOf(themeId).focus, ...stat(o), outlets: mine.length });
  }
  for (const plainId of SHOWCASE_PLAIN) {
    const vid = demoId(plainId);
    const v = vendors.get(vid); if (!v || v.status !== "Approved" || v.hiddenByAdmin) continue;
    const mine = db.outlets.filter((o) => o.vendorId === vid); const o = pick(mine); if (!o) continue;
    const name = plainName(shownName(v, o)), tile = tileColour(name);
    out.push({ key: vid, outletId: o.id, name, area: o.name?.includes(" · ") ? o.name.split(" · ").slice(1).join(" · ") : o.neighbourhood, themed: false, brand: tile, ink: readableOn(tile), logo: plainLogo(vid), ...stat(o), outlets: mine.length });
  }
  return out;
}
