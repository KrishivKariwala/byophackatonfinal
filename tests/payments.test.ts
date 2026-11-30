import { afterEach, describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { razorpayConfigured, verifyCheckoutSignature, verifyWebhookSignature } from "@/lib/payments";

const KEYS = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET"];
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
afterEach(() => { for (const k of KEYS) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });
const hmac = (secret: string, data: string) => crypto.createHmac("sha256", secret).update(data).digest("hex");

describe("Razorpay test mode rules", () => {
  it("only rzp_test_ keys switch it on; live keys and missing keys never do", () => {
    process.env.RAZORPAY_KEY_SECRET = "s";
    process.env.RAZORPAY_KEY_ID = "rzp_test_abc"; expect(razorpayConfigured()).toBe(true);
    process.env.RAZORPAY_KEY_ID = "rzp_live_abc"; expect(razorpayConfigured()).toBe(false);
    process.env.RAZORPAY_KEY_ID = ""; expect(razorpayConfigured()).toBe(false);
    process.env.RAZORPAY_KEY_ID = "rzp_test_abc"; delete process.env.RAZORPAY_KEY_SECRET; expect(razorpayConfigured()).toBe(false);
  });
  it("the checkout signature is HMAC-SHA256(order|payment, key secret)", () => {
    process.env.RAZORPAY_KEY_SECRET = "key-secret";
    const sig = hmac("key-secret", "order_1|pay_1");
    expect(verifyCheckoutSignature("order_1", "pay_1", sig)).toBe(true);
    expect(verifyCheckoutSignature("order_1", "pay_2", sig)).toBe(false);   // another payment
    expect(verifyCheckoutSignature("order_2", "pay_1", sig)).toBe(false);   // another order
    expect(verifyCheckoutSignature("order_1", "pay_1", sig.toUpperCase())).toBe(false);
    expect(verifyCheckoutSignature("order_1", "pay_1", "")).toBe(false);
    delete process.env.RAZORPAY_KEY_SECRET; expect(verifyCheckoutSignature("order_1", "pay_1", sig)).toBe(false); // no secret: nothing verifies
  });
  it("the webhook signature is HMAC-SHA256(raw body, webhook secret), and an unset secret rejects everything", () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = "hook-secret";
    const body = '{"event":"payment.captured"}', sig = hmac("hook-secret", body);
    expect(verifyWebhookSignature(body, sig)).toBe(true);
    expect(verifyWebhookSignature(body + " ", sig)).toBe(false);
    expect(verifyWebhookSignature(body, hmac("other", body))).toBe(false);
    expect(verifyWebhookSignature(body, "")).toBe(false);
    delete process.env.RAZORPAY_WEBHOOK_SECRET; expect(verifyWebhookSignature(body, hmac("", body))).toBe(false);
  });
});
