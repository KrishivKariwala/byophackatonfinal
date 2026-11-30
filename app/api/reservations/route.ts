import { handle, body } from "@/lib/api";
import { attachGatewayOrder, failOnlinePayment, reserve } from "@/lib/services";
import { getActor } from "@/lib/session";
import { createRazorpayOrder, razorpayConfigured } from "@/lib/payments";
import { rateLimit } from "@/lib/ratelimit";
import { RULES, RuleError } from "@/lib/rules";
import type { PaymentMethod } from "@/lib/types";

export async function POST(req: Request) {
  return handle(async () => {
    const actor = await getActor();
    if (actor) rateLimit(`reserve:${actor.id}`, RULES.RESERVE_RATE_LIMIT.max, RULES.RESERVE_RATE_LIMIT.windowMs);
    const b = await body<{ listingId: string; qty: number; method: PaymentMethod; useCredit?: boolean }>(req);
    const result = await reserve(actor, { listingId: String(b.listingId), qty: Number(b.qty), method: b.method, useCredit: b.useCredit === true });
    if (result.kind === "hold" && razorpayConfigured()) {
      let order: { id: string };
      try { order = await createRazorpayOrder(result.amount, result.holdId); }
      catch (e) { // the gateway could not make an order: the dish must not stay held for nobody
        console.error("could not create the Razorpay order", e);
        await failOnlinePayment(actor, result.holdId).catch(() => undefined);
        throw new RuleError("gateway_unavailable", "Payment is not available right now. Nothing was charged. Please try again in a moment.", 503);
      }
      await attachGatewayOrder(result.holdId, order.id, "razorpay_test");
      return { ...result, gatewayOrderId: order.id, gateway: "razorpay_test" };
    }
    return { ...result, gateway: result.kind === "hold" ? "demo" : "cash_at_pickup" };
  });
}
