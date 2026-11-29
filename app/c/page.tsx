import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { sweep } from "@/lib/services";
import { buildItems, explore } from "@/lib/consumer/explore";
import { featuredRestaurants } from "@/lib/consumer/showcase";
import { fromSearchParams, originOf } from "@/lib/consumer/filters";
import { kitchenEnabled } from "@/lib/kitchen-themes";
import { readDb, now } from "@/lib/store";
import { usualFor } from "@/lib/consumer/usual";
import { liveFollows } from "@/lib/consumer/alerts";
import { ExploreView } from "@/components/consumer/ExploreView";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.discover") };
}

/** The customer's Explore. The first screen is built on the server from the address, so a shared or reloaded search shows its results straight away. */
export default async function CustomerHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requirePage("customer");
  await sweep();
  const sp = await searchParams;
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string") u.set(k, v);
  const f = fromSearchParams(u);
  const o = originOf(f);
  const result = await explore({
    lat: o.lat, lng: o.lng, radiusKm: f.radius, q: f.q || undefined,
    diets: f.diets.length ? f.diets : undefined, avoid: f.avoid.length ? f.avoid : undefined, cuisines: f.cuisines.length ? f.cuisines : undefined,
    minPrice: f.minPrice ?? undefined, maxPrice: f.maxPrice ?? undefined, minRating: f.minRating ?? undefined, minDiscount: f.minDiscount ?? undefined,
    openNow: f.openNow || undefined, closingSoon: f.closingSoon || undefined, surpriseOnly: f.surpriseOnly || undefined,
    after: f.after || undefined, by: f.by || undefined, category: f.category || undefined, sort: f.sort,
  });
  const db = await readDb();
  const un = usualFor(db, me, now(db));
  const usual = un?.item ? { listingId: un.item.id, title: un.item.title, restaurant: un.restaurant, price: un.item.rescuePrice, original: un.item.originalPrice, left: un.item.qtyAvailable, picks: un.picks, method: un.method, credit: un.credit } : null;
  const followsLive = liveFollows(db, me, now(db)).length;
  // the test version's five restaurants, always shown at the top of the default view (with or without a dish listed today)
  const plainView = !f.q.trim() && !f.diets.length && !f.cuisines.length && !f.avoid.length && !f.category && !f.openNow && !f.closingSoon && !f.surpriseOnly && f.minPrice == null && f.maxPrice == null && f.minRating == null && f.minDiscount == null && !f.after && !f.by;
  const featured = kitchenEnabled() && plainView ? featuredRestaurants(db, buildItems(db, { lat: 12.95, lng: 77.62 }, now(db))) : [];
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <ExploreView initial={f} initialResult={JSON.parse(JSON.stringify(result))} hasMapKey={Boolean(process.env.NEXT_PUBLIC_MAPS_API_KEY)} street={kitchenEnabled()} uid={me.id} usual={usual} followsLive={followsLive} featured={JSON.parse(JSON.stringify(featured))} />
    </div>
  );
}
