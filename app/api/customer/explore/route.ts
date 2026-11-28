import { handle } from "@/lib/api";
import { sweep } from "@/lib/services";
import { explore, decide, type ExploreParams } from "@/lib/consumer/explore";
import { fromSearchParams, originOf } from "@/lib/consumer/filters";
import { getActor } from "@/lib/session";

export const dynamic = "force-dynamic";

/** The customer's Explore feed (public like the old feed: browsing needs no sign-in). `?decide=1` returns one pick with its reasons instead of the list. */
export async function GET(req: Request) {
  return handle(async () => {
    await sweep();
    const u = new URL(req.url).searchParams;
    const f = fromSearchParams(u);
    const o = originOf(f);
    const p: ExploreParams = {
      lat: o.lat, lng: o.lng, radiusKm: f.radius, q: f.q || undefined,
      diets: f.diets.length ? f.diets : undefined, avoid: f.avoid.length ? f.avoid : undefined, cuisines: f.cuisines.length ? f.cuisines : undefined,
      minPrice: f.minPrice ?? undefined, maxPrice: f.maxPrice ?? undefined, minRating: f.minRating ?? undefined, minDiscount: f.minDiscount ?? undefined,
      openNow: f.openNow || undefined, closingSoon: f.closingSoon || undefined, surpriseOnly: f.surpriseOnly || undefined,
      after: f.after || undefined, by: f.by || undefined, category: f.category || undefined, sort: f.sort,
      offset: Number(u.get("offset")) || 0, limit: Number(u.get("limit")) || 60,
    };
    if (u.get("decide") === "1") {
      const a = await getActor();
      const skip = (u.get("skip") ?? "").split(",").filter((x) => /^[\w-]{1,40}$/.test(x)).slice(0, 150);
      return await decide(p, a?.role === "customer" ? a.id : undefined, skip);
    }
    return await explore(p);
  });
}
