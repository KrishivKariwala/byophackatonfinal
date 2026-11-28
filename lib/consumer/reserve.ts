import "server-only";
import { completedPickups } from "../services";
import { RULES } from "../rules";
import { cfg } from "../p2/settings";
import { creditQuote } from "../p2/credits";
import type { DB, Profile } from "../types";
import type { ReserveCommon } from "@/components/consumer/RestaurantMenu";

/** what every reserve box for one outlet shares: the customer's limits and the outlet's payment options (the dish gives its own price and stock). Same rules as the dish page. */
export function reserveFor(db: DB, me: Profile, outlet: { payAtPickup: boolean }, vendorMaxUnits: number | undefined, nowMs: number, t: (k: string, v?: Record<string, string | number>) => string): ReserveCommon {
  const picks = completedPickups(db, me.id);
  const payOk = outlet.payAtPickup && picks >= RULES.PAY_AT_PICKUP_MIN_PICKUPS;
  const active = db.reservations.filter((r) => r.customerId === me.id && (r.status === "Reserved" || r.status === "Ready")).length + db.holds.filter((h) => h.customerId === me.id && h.status === "Active").length;
  const unitCap = Math.max(RULES.MAX_UNITS_PER_ORDER, vendorMaxUnits ?? 0);
  const suspended = me.suspendedUntil && Date.parse(me.suspendedUntil) > nowMs ? me.suspendedUntil.slice(0, 10) : null;
  const c = cfg(db);
  return {
    payAtPickup: payOk, payAtPickupNote: !outlet.payAtPickup ? t("listing.payOff") : t("listing.payLocked", { need: RULES.PAY_AT_PICKUP_MIN_PICKUPS, done: picks }), activeCount: active,
    policy: t("cancel.policy", { minutes: c.freeCancelMinutes }), creditBalance: creditQuote(db, me.id, 0, nowMs).balance, creditMaxPct: c.creditMaxPct, maxActive: c.maxActiveReservations, holdMinutes: c.holdMinutes,
    uid: me.id, unitCap, suspended, limits: t("listing.limits", { max: unitCap, active: c.maxActiveReservations, have: active }),
  };
}
