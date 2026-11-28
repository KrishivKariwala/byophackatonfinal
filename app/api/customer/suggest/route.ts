import { handle } from "@/lib/api";
import { suggest } from "@/lib/consumer/explore";
import { fromSearchParams, originOf } from "@/lib/consumer/filters";

export const dynamic = "force-dynamic";

/** Words to offer while a customer types (dish types, cuisines, restaurants, dishes that exist right now). Public, like the feed. */
export async function GET(req: Request) {
  return handle(async () => {
    const u = new URL(req.url).searchParams;
    const f = fromSearchParams(u);
    return await suggest((u.get("s") ?? "").slice(0, 40), originOf(f), f.radius);
  });
}
