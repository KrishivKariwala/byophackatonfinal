import { handle } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { sweep } from "@/lib/services";
import { readDb, now } from "@/lib/store";
import { getActor } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { walkView } from "@/lib/consumer/walk";
import { reserveFor } from "@/lib/consumer/reserve";

export const dynamic = "force-dynamic";

/**
 * Everything the walk-in needs for one restaurant, as data: its kitchen's look and dishes, which of them are on offer today with their price and stock, the customer's
 * reserve limits. The Walking Street fetches it ahead of time (while the customer is still walking up to the door) so the kitchen can open on the spot, in the same
 * scene, without loading a new page. Customers only: it carries their own reserve limits.
 */
export async function GET(req: Request) {
  return handle(async () => {
    await sweep();
    const me = await getActor();
    if (!me || me.role !== "customer") throw new RuleError("forbidden", "Sign in as a customer to walk in.", 403);
    const outletId = String(new URL(req.url).searchParams.get("outlet") ?? "");
    if (!/^[\w-]{1,40}$/.test(outletId)) throw new RuleError("not_found", "No such restaurant.", 404);
    const db = await readDb();
    const n = now(db);
    const w = walkView(db, outletId, n);
    if (!w) throw new RuleError("not_found", "This restaurant has no walk-in.", 404);
    const { t } = await getT();
    const vendor = db.vendors.find((x) => x.id === w.view.vendorId)!;
    const reserve = reserveFor(db, me, { payAtPickup: w.view.payAtPickup }, vendor.maxUnitsPerOrder, n, t);
    return { theme: w.theme, dishes: w.dishes, extras: w.extras, reserve, restaurant: { outletId, name: w.view.plain, area: w.view.area } };
  });
}
