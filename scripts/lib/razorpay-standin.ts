/**
 * A STAND-IN for Razorpay's test API, for running the payment flows without real rzp_test_ keys. It is NOT Razorpay. It follows the same rules the app depends on:
 *   - the API needs HTTP Basic auth with key_id:key_secret (else 401);
 *   - POST /v1/orders  makes an order {id: order_..., amount (paise), currency, receipt};
 *   - a customer's payment is signed for the checkout page as HMAC_SHA256(order_id|payment_id, key_secret) (hex), and announced by a webhook signed
 *     as HMAC_SHA256(raw body, webhook_secret) in the x-razorpay-signature header (the two rules of Razorpay's documentation);
 *   - POST /v1/payments/:id/refund refunds a captured payment, never more than what was captured (else 400).
 * Failures can be switched on for one call (failNext) to see how the app copes when the gateway is down.
 */
import http from "node:http";
import crypto from "node:crypto";

export interface StandIn {
  base: string; keyId: string; keySecret: string; webhookSecret: string;
  orders: { id: string; amount: number; currency: string; receipt: string }[];
  payments: { id: string; orderId: string; amount: number; refunded: number }[];
  refunds: { id: string; paymentId: string; amount: number }[];
  apiCalls: { method: string; path: string; status: number }[];
  /** the customer pays an order: returns what Razorpay would hand the checkout page and send the webhook */
  pay: (orderId: string) => { paymentId: string; checkout: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }; webhook: { raw: string; signature: string } };
  sign: (data: string, secret?: string) => string;
  failNext: (what: "order" | "refund") => void;
  close: () => Promise<void>;
}

export async function startStandIn(port: number, opts: { keyId?: string; keySecret?: string; webhookSecret?: string } = {}): Promise<StandIn> {
  const keyId = opts.keyId ?? "rzp_test_standin0001", keySecret = opts.keySecret ?? crypto.randomBytes(12).toString("hex"), webhookSecret = opts.webhookSecret ?? crypto.randomBytes(12).toString("hex");
  const sign = (data: string, secret = keySecret) => crypto.createHmac("sha256", secret).update(data).digest("hex");
  const rid = (p: string) => `${p}_${crypto.randomBytes(7).toString("hex")}`;
  const s = { orders: [] as StandIn["orders"], payments: [] as StandIn["payments"], refunds: [] as StandIn["refunds"], apiCalls: [] as StandIn["apiCalls"] };
  const fail = new Set<string>();
  const server = http.createServer((req, res) => {
    let body = ""; req.on("data", (d) => (body += d)); req.on("end", () => {
      const send = (status: number, j: unknown) => { s.apiCalls.push({ method: req.method!, path: req.url!, status }); res.statusCode = status; res.setHeader("content-type", "application/json"); res.end(JSON.stringify(j)); };
      const err = (status: number, description: string) => send(status, { error: { code: "BAD_REQUEST_ERROR", description } });
      const want = "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      if (req.headers.authorization !== want) return err(401, "Authentication failed");
      let j: Record<string, unknown> = {}; try { j = body ? JSON.parse(body) : {}; } catch { return err(400, "Invalid JSON"); }
      if (req.method === "POST" && req.url === "/v1/orders") {
        if (fail.delete("order")) return err(500, "The server could not make an order");
        if (!Number.isInteger(j.amount) || (j.amount as number) < 100) return err(400, "Order amount less than minimum amount allowed");
        if (j.currency !== "INR") return err(400, "The currency provided is not supported");
        const o = { id: rid("order"), amount: j.amount as number, currency: "INR", receipt: String(j.receipt ?? "") }; s.orders.push(o);
        return send(200, { ...o, status: "created", amount_paid: 0, amount_due: o.amount, attempts: 0 });
      }
      const m = /^\/v1\/payments\/([^/]+)\/refund$/.exec(req.url ?? "");
      if (req.method === "POST" && m) {
        if (fail.delete("refund")) return err(500, "The server could not refund");
        const p = s.payments.find((x) => x.id === decodeURIComponent(m[1]));
        if (!p) return err(400, "The id provided does not exist");
        const amount = Number(j.amount ?? p.amount - p.refunded);
        if (!Number.isInteger(amount) || amount <= 0) return err(400, "Invalid refund amount");
        if (p.refunded + amount > p.amount) return err(400, "The refund amount provided is greater than amount captured");
        p.refunded += amount; const r = { id: rid("rfnd"), paymentId: p.id, amount }; s.refunds.push(r);
        return send(200, { id: r.id, entity: "refund", payment_id: p.id, amount, currency: "INR", status: "processed" });
      }
      return err(404, "The requested URL was not found");
    });
  });
  await new Promise<void>((r) => server.listen(port, "127.0.0.1", r));
  return {
    base: `http://127.0.0.1:${port}`, keyId, keySecret, webhookSecret, ...s,
    pay(orderId) {
      const o = s.orders.find((x) => x.id === orderId); if (!o) throw new Error("no such order in the stand-in: " + orderId);
      const paymentId = rid("pay"); s.payments.push({ id: paymentId, orderId, amount: o.amount, refunded: 0 });
      const raw = JSON.stringify({ entity: "event", event: "payment.captured", payload: { payment: { entity: { id: paymentId, order_id: orderId, amount: o.amount, currency: "INR", status: "captured" } } } });
      return { paymentId, checkout: { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sign(`${orderId}|${paymentId}`) }, webhook: { raw, signature: sign(raw, webhookSecret) } };
    },
    sign, failNext: (w) => { fail.add(w); },
    close: () => new Promise((r) => server.close(() => r())),
  };
}
