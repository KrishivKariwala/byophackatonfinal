/**
 * Issue #17: the Razorpay test-mode flows, run end to end through the app's real HTTP routes against a STAND-IN for Razorpay's test API (scripts/lib/razorpay-standin.ts),
 * because no real rzp_test_ keys were available. The stand-in follows Razorpay's documented rules (Basic auth, order API, checkout signature, webhook signature, refund limits),
 * so this proves OUR side: that we sign-check, refund, never revive a lapsed order and never double-refund. It cannot prove Razorpay's own servers accept our calls:
 * that needs one run with real keys (set the four RAZORPAY_* variables and run `RAZORPAY_REAL=1 npx tsx scripts/e2e-razorpay.ts`, which skips the stand-in's failure switches).
 * Scenarios: reserve -> pay -> pickup; webhook-only confirmation; webhook signature failures; late callback after the hold expired (refund, no order); cancel with refund;
 * a duplicate webhook; the vendor cancelling a listing with paid orders; the gateway being down.
 * Usage: npm run build && npx tsx scripts/e2e-razorpay.ts       Writes test-results/razorpay-standin.json and .md
 */
import fs from "node:fs";
import { startServer } from "./lib/browser-harness";
import { startStandIn } from "./lib/razorpay-standin";

type Res = { status: number; json: any; text: string };
const rows: { scenario: string; check: string; ok: boolean; detail: string }[] = [];
let scenario = "";
const check = (name: string, cond: unknown, detail = "") => { rows.push({ scenario, check: name, ok: !!cond, detail }); console.log(`${cond ? "PASS" : "FAIL"}  [${scenario}] ${name}${detail ? "  — " + detail : ""}`); };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const iso = (ms: number) => new Date(ms).toISOString();

(async () => {
  const standin = await startStandIn(3497);
  const srv = await startServer(3498, "e2e-razorpay", {
    VERCEL_ENV: "preview", RAZORPAY_KEY_ID: standin.keyId, RAZORPAY_KEY_SECRET: standin.keySecret, RAZORPAY_WEBHOOK_SECRET: standin.webhookSecret,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: standin.keyId, RAZORPAY_API_BASE: standin.base,
  });
  const base = srv.base;
  const jars = new Map<string, string>();
  const call = async (user: string | null, method: string, path: string, body?: unknown, headers: Record<string, string> = {}, raw?: string): Promise<Res> => {
    const h: Record<string, string> = { ...headers }; if (user && jars.has(user)) h.cookie = jars.get(user)!;
    if (body !== undefined && raw === undefined) h["content-type"] = "application/json";
    const r = await fetch(base + path, { method, headers: h, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)), redirect: "manual" });
    const text = await r.text(); let json: any = null; try { json = JSON.parse(text); } catch { /* html */ }
    return { status: r.status, json, text };
  };
  const login = async (id: string, as = id) => { const r = await fetch(base + "/api/auth/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId: id }) }); if (!(await r.json()).ok) throw new Error("login " + id); jars.set(as, r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ")); };
  const readDb = async (): Promise<any> => { await sleep(150); return JSON.parse(fs.readFileSync(srv.db, "utf8")); };
  let offsetMin = 0; // how far the demo clock has been moved
  const clock = async (minutes: number) => { const r = await call("admin", "POST", "/api/demo", { action: "clock", minutes }); offsetMin += minutes; return r; };
  let nb = 0;
  const buyer = async (): Promise<string> => { // a fresh customer (the app allows 3 active reservations each)
    const key = `buyer${++nb}`; const r = await fetch(base + "/api/auth/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: `Buyer ${nb}`, phone: `+9198000001${String(nb).padStart(2, "0")}`, password: "Test-pass-2026", mode: "register", role: "customer" }) });
    if (!(await r.json()).ok) throw new Error("signup " + key); jars.set(key, r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ")); return key;
  };
  let n = 0;
  const mk = async (title: string, qty: number, startMin: number, price = 150) => {
    const now = Date.now() + offsetMin * 60_000; n++;
    const r = await call("vendor", "POST", "/api/vendor/listings", { title: `${title} ${n}`, category: "Meals", diet: "Vegetarian", originalPrice: price * 2, rescuePrice: price, qty, outletId: "o_paris_1", preparedAt: iso(now - 600_000), windowStart: iso(now + startMin * 60_000), windowEnd: iso(now + 900 * 60_000), safeUntil: iso(now + 20 * 3600_000), safetyDeclaration: true });
    if (!r.json?.ok) throw new Error("listing: " + r.text); return r.json.data.id as string;
  };
  const stock = async (id: string) => (await readDb()).listings.find((l: any) => l.id === id).qtyAvailable as number;
  const reserve = async (user: string, listingId: string, qty = 1) => { const r = await call(user, "POST", "/api/reservations", { listingId, qty, method: "online" }); if (!r.json?.ok && !process.env.EXPECT_FAIL) { if (!(r.status >= 500 || r.json?.code === "gateway_unavailable")) throw new Error(`reserve refused for ${user}: ${r.text}`); } return { ...r, hold: r.json?.data }; };
  const verify = (user: string, holdId: string, body: unknown) => call(user, "POST", `/api/checkout/${holdId}/verify`, body);
  const webhook = (raw: string, sig?: string) => call(null, "POST", "/api/payments/webhook", undefined, sig === undefined ? {} : { "x-razorpay-signature": sig }, raw);
  const dbOf = async (holdId: string) => { const d = await readDb(); const hold = d.holds.find((h: any) => h.id === holdId); const pay = d.payments.find((p: any) => p.holdId === holdId); const res = d.reservations.find((r: any) => r.holdId === holdId); const refunds = d.refunds.filter((r: any) => r.paymentId === pay?.id); return { hold, pay, res, refunds }; };

  try {
    await login("u_paris", "vendor"); await login("u_admin", "admin"); await login("u_priya", "priya"); await login("u_arjun" in {} ? "u_arjun" : "u_priya", "other");
    // a second customer: sign up one
    const su = await fetch(base + "/api/auth/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Second Buyer", phone: "+919800000042", password: "Test-pass-2026", mode: "register", role: "customer" }) });
    if (!(await su.json()).ok) throw new Error("signup"); jars.set("other", su.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "));

    // ============================================================ 1. reserve -> pay -> pickup
    scenario = "1 reserve, pay, pick up";
    const l1 = await mk("Razorpay run bowl", 6, 4); const before = await stock(l1);
    const r1 = await reserve("priya", l1, 2);
    check("reserving online makes a hold and a gateway order", r1.hold?.kind === "hold" && /^order_/.test(r1.hold?.gatewayOrderId ?? ""), `order ${r1.hold?.gatewayOrderId}`);
    const order = standin.orders.find((o) => o.id === r1.hold.gatewayOrderId);
    check("the order sent to Razorpay has the right amount in paise (₹ x 100), INR and our hold id as the receipt", order && order.amount === r1.hold.amount * 100 && order.currency === "INR" && order.receipt === r1.hold.holdId, `${order?.amount} paise`);
    check("the stock is held while the customer pays", (await stock(l1)) === before - 2);
    const p1 = standin.pay(r1.hold.gatewayOrderId);
    const badSig = await verify("priya", r1.hold.holdId, { ...p1.checkout, razorpay_signature: "0".repeat(64) });
    check("a checkout callback with a wrong signature is rejected", badSig.status === 400 && badSig.json?.code === "bad_signature", `HTTP ${badSig.status} ${badSig.json?.code}`);
    check("...and a callback with the signature removed is rejected", (await verify("priya", r1.hold.holdId, { ...p1.checkout, razorpay_signature: "" })).status === 400);
    check("...and a signature made with another secret is rejected", (await verify("priya", r1.hold.holdId, { ...p1.checkout, razorpay_signature: standin.sign(`${p1.checkout.razorpay_order_id}|${p1.checkout.razorpay_payment_id}`, "not-the-secret") })).status === 400);
    const wrongOrder = await verify("priya", r1.hold.holdId, { ...p1.checkout, razorpay_order_id: "order_someoneelses" });
    check("a callback naming a different order is rejected", wrongOrder.status === 400 && wrongOrder.json?.code === "order_mismatch");
    let st = await dbOf(r1.hold.holdId);
    check("after those attempts nothing was confirmed: the hold is still active, no reservation exists", st.hold.status === "Active" && !st.res);
    const other = await verify("other", r1.hold.holdId, p1.checkout);
    check("another customer cannot confirm someone else's checkout, even with a valid signature", other.status === 403 || other.json?.ok === false, `HTTP ${other.status}`);
    const good = await verify("priya", r1.hold.holdId, p1.checkout);
    check("the correctly signed callback confirms the order", good.json?.data?.outcome === "confirmed" && !!good.json?.data?.reservationId, `outcome ${good.json?.data?.outcome}`);
    st = await dbOf(r1.hold.holdId);
    check("the reservation is Reserved and the payment is recorded against Razorpay's payment id", st.res?.status === "Reserved" && st.pay?.status === "Test Payment Successful" && st.pay?.gatewayPaymentId === p1.paymentId && st.pay?.gateway === "razorpay_test");
    const dup = await verify("priya", r1.hold.holdId, p1.checkout);
    check("the same callback sent again is a duplicate: no second order, no second stock change", dup.json?.data?.outcome === "duplicate" && (await readDb()).reservations.filter((r: any) => r.holdId === r1.hold.holdId).length === 1 && (await stock(l1)) === before - 2);
    const dupHook = await webhook(p1.webhook.raw, p1.webhook.signature);
    check("the webhook for the same payment (duplicate webhook) is acknowledged but changes nothing", dupHook.status === 200 && dupHook.json?.data?.outcome === "duplicate" && (await readDb()).reservations.filter((r: any) => r.holdId === r1.hold.holdId).length === 1);
    await clock(15);
    const page = await call("priya", "GET", `/c/orders/${st.res.id}`);
    const code = /tracking-\[0\.3em\][^>]*>(\d{4})</.exec(page.text)?.[1];
    check("the customer's pickup pass shows a 4-digit code", !!code, code ?? "none");
    const ho = await call("vendor", "POST", "/api/vendor/handover", { code });
    check("the restaurant hands the order over with that code", ho.json?.ok === true && (await dbOf(r1.hold.holdId)).res.status === "Picked up", `HTTP ${ho.status}`);
    check("no refund was made for a completed order", standin.refunds.filter((x) => x.paymentId === p1.paymentId).length === 0);

    // ============================================================ 2. webhook-only confirmation (the customer closed the tab)
    const U2 = await buyer(); scenario = "2 webhook confirms an order";
    const l2 = await mk("Razorpay webhook bowl", 4, 4); const r2 = await reserve(U2, l2, 1); const p2 = standin.pay(r2.hold.gatewayOrderId);
    const w2 = await webhook(p2.webhook.raw, p2.webhook.signature);
    check("a correctly signed payment.captured webhook confirms the order by itself", w2.status === 200 && w2.json?.data?.outcome === "confirmed", `outcome ${w2.json?.data?.outcome}`);
    check("the order exists once", (await readDb()).reservations.filter((r: any) => r.holdId === r2.hold.holdId).length === 1);
    const w2b = await webhook(p2.webhook.raw, p2.webhook.signature);
    check("the same webhook delivered twice does nothing the second time (idempotent)", w2b.json?.data?.outcome === "duplicate" && (await readDb()).reservations.filter((r: any) => r.holdId === r2.hold.holdId).length === 1 && standin.refunds.length === 0);
    const w2c = await verify(U2, r2.hold.holdId, p2.checkout);
    check("...and the customer's own callback arriving afterwards is also a duplicate", w2c.json?.data?.outcome === "duplicate");

    // ============================================================ 3. webhook signature failures
    const U3 = await buyer(); scenario = "3 webhook signature failures";
    const l3 = await mk("Razorpay signature bowl", 4, 4); const r3 = await reserve(U3, l3, 1); const p3 = standin.pay(r3.hold.gatewayOrderId);
    const tries: [string, Res][] = [
      ["no signature header", await webhook(p3.webhook.raw)],
      ["an empty signature", await webhook(p3.webhook.raw, "")],
      ["a signature made with the wrong secret", await webhook(p3.webhook.raw, standin.sign(p3.webhook.raw, "wrong-secret"))],
      ["a signature of the checkout kind (key secret, not webhook secret)", await webhook(p3.webhook.raw, standin.sign(p3.webhook.raw, standin.keySecret))],
      ["a body changed after signing", await webhook(p3.webhook.raw.replace('"captured"', '"captured "'), p3.webhook.signature)],
      ["garbage", await webhook(p3.webhook.raw, "deadbeef")],
    ];
    for (const [what, r] of tries) check(`rejected with 400: ${what}`, r.status === 400 && r.json?.ok === false, `HTTP ${r.status}`);
    st = await dbOf(r3.hold.holdId);
    check("none of them confirmed anything: the hold is still active and no order exists", st.hold.status === "Active" && !st.res && standin.refunds.length === 0);
    const ign = await webhook(JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: p3.paymentId, order_id: r3.hold.gatewayOrderId } } } }), "");
    check("(an unsigned payment.failed is also rejected)", ign.status === 400);
    const rawFailed = JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: p3.paymentId, order_id: r3.hold.gatewayOrderId } } } });
    const okIgnored = await webhook(rawFailed, standin.sign(rawFailed, standin.webhookSecret));
    check("a correctly signed event we do not act on is acknowledged and ignored", okIgnored.status === 200 && okIgnored.json?.ignored === "payment.failed" && (await dbOf(r3.hold.holdId)).hold.status === "Active");
    const w3 = await webhook(p3.webhook.raw, p3.webhook.signature);
    check("the correctly signed webhook then confirms it", w3.json?.data?.outcome === "confirmed");

    // ============================================================ 4. late callback after the hold expired
    const U4 = await buyer(); scenario = "4 late payment after the hold expired";
    const l4 = await mk("Razorpay late bowl", 5, 4); const b4 = await stock(l4); const r4 = await reserve(U4, l4, 2);
    check("the dish is held", (await stock(l4)) === b4 - 2);
    await clock(6); // the checkout hold lasts 5 minutes
    check("after 6 minutes the hold has lapsed and the dish is back on sale", (await stock(l4)) === b4 && (await dbOf(r4.hold.holdId)).hold.status !== "Active");
    const p4 = standin.pay(r4.hold.gatewayOrderId); const refundsBefore = standin.refunds.length;
    const late = await verify(U4, r4.hold.holdId, p4.checkout);
    check("a correctly signed callback that arrives late is answered with a refund, not an order", late.json?.data?.outcome === "late_refund", `outcome ${late.json?.data?.outcome}`);
    st = await dbOf(r4.hold.holdId);
    check("no reservation was made and the dish was not taken from stock again (the order is not revived)", !st.res && (await stock(l4)) === b4);
    const sr = standin.refunds.filter((x) => x.paymentId === p4.paymentId);
    check("the money was refunded through Razorpay's refund API, in full, once", sr.length === 1 && sr[0].amount === r4.hold.amount * 100 && standin.refunds.length === refundsBefore + 1, `${sr[0]?.amount} paise`);
    check("our records say Refunded", st.refunds.length === 1 && st.refunds[0].status === "Refunded" && st.pay.status === "Refunded");
    const late2 = await verify(U4, r4.hold.holdId, p4.checkout); const lateHook = await webhook(p4.webhook.raw, p4.webhook.signature);
    check("the same late payment reported again (callback, then webhook) is not refunded a second time", late2.json?.data?.outcome === "duplicate" && lateHook.json?.data?.outcome === "duplicate" && standin.refunds.filter((x) => x.paymentId === p4.paymentId).length === 1);
    const r4b = await reserve(U4, l4, 1); await clock(6); const p4b = standin.pay(r4b.hold.gatewayOrderId);
    const lateWh = await webhook(p4b.webhook.raw, p4b.webhook.signature);
    check("a late payment announced only by webhook is refunded the same way", lateWh.json?.data?.outcome === "late_refund" && standin.refunds.filter((x) => x.paymentId === p4b.paymentId).length === 1 && !(await dbOf(r4b.hold.holdId)).res);

    // ============================================================ 5. cancel with refund
    const U5 = await buyer(); scenario = "5 cancel with refund";
    const l5 = await mk("Razorpay cancel bowl", 4, 180); const b5 = await stock(l5); const r5 = await reserve(U5, l5, 2); const p5 = standin.pay(r5.hold.gatewayOrderId);
    const c5 = await verify(U5, r5.hold.holdId, p5.checkout); const res5 = c5.json.data.reservationId;
    const cancel = await call(U5, "POST", `/api/reservations/${res5}/cancel`);
    check("the customer cancels a paid order early", cancel.json?.ok === true && cancel.json?.data?.free === true, `HTTP ${cancel.status}`);
    const sr5 = standin.refunds.filter((x) => x.paymentId === p5.paymentId);
    check("the full amount was refunded through Razorpay's refund API", sr5.length === 1 && sr5[0].amount === r5.hold.amount * 100, `${sr5[0]?.amount} paise`);
    st = await dbOf(r5.hold.holdId);
    check("our records say Refunded, the order is Cancelled and the dish is back in stock", st.pay.status === "Refunded" && st.res.status === "Cancelled" && (await stock(l5)) === b5);
    const again = await call(U5, "POST", `/api/reservations/${res5}/cancel`);
    check("cancelling again is refused and refunds nothing more", again.status >= 400 && standin.refunds.filter((x) => x.paymentId === p5.paymentId).length === 1, `HTTP ${again.status}`);

    // ============================================================ 6. the vendor cancels a listing with a paid order
    const U6 = await buyer(); scenario = "6 vendor cancels a listing";
    const l6 = await mk("Razorpay vendor cancel bowl", 4, 180); const r6 = await reserve(U6, l6, 1); const p6 = standin.pay(r6.hold.gatewayOrderId); await verify(U6, r6.hold.holdId, p6.checkout);
    const vc = await call("vendor", "POST", `/api/vendor/listings/${l6}`, { action: "cancel", reason: "Run finished" });
    check("the restaurant cancels the listing", vc.json?.ok === true, `HTTP ${vc.status}`);
    check("the paid order is refunded through Razorpay and recorded as Refunded", standin.refunds.filter((x) => x.paymentId === p6.paymentId).length === 1 && (await dbOf(r6.hold.holdId)).pay.status === "Refunded");

    // ============================================================ 7. the gateway is down
    const U7 = await buyer(); scenario = "7 the gateway is down";
    const l7 = await mk("Razorpay outage bowl", 3, 180); const b7 = await stock(l7);
    standin.failNext("order"); const down = await reserve(U7, l7, 1);
    check("if Razorpay cannot make the order the customer is told, and nothing is charged", down.status === 503 && down.json?.code === "gateway_unavailable", `HTTP ${down.status}`);
    check("...and the dish is not left held for nobody", (await stock(l7)) === b7 && (await readDb()).holds.filter((h: any) => h.listingId === l7 && h.status === "Active").length === 0);
    const r7 = await reserve(U7, l7, 1); const p7 = standin.pay(r7.hold.gatewayOrderId); const res7 = (await verify(U7, r7.hold.holdId, p7.checkout)).json.data.reservationId;
    standin.failNext("refund"); const c7 = await call(U7, "POST", `/api/reservations/${res7}/cancel`);
    st = await dbOf(r7.hold.holdId);
    check("if Razorpay's refund call fails the cancel still works and the refund stays 'Refund Pending' for follow-up (never marked Refunded)", c7.json?.ok === true && st.refunds[0]?.status === "Refund Pending" && st.pay.status !== "Refunded");

    // ============================================================ how the app talked to Razorpay
    scenario = "all calls";
    check("every call the app made to the Razorpay API carried the key (none was refused for authentication)", !standin.apiCalls.some((c) => c.status === 401));
    check("the app only used the order and refund endpoints", standin.apiCalls.every((c) => c.path === "/v1/orders" || /^\/v1\/payments\/[^/]+\/refund$/.test(c.path)));
    check("no refund was ever more than what was captured (the stand-in would have refused)", !standin.apiCalls.some((c) => c.status === 400));
  } finally {
    await srv.stop(); await standin.close();
    const failed = rows.filter((r) => !r.ok);
    fs.mkdirSync("test-results", { recursive: true });
    fs.writeFileSync("test-results/razorpay-standin.json", JSON.stringify({ at: new Date().toISOString(), kind: "stand-in for Razorpay's test API (not Razorpay itself)", checks: rows.length, failed: failed.length, rows, razorpayApiCalls: standin.apiCalls.length }, null, 1));
    const md = ["# Razorpay test-mode flows (issue #17): run against a stand-in", "", "Run on " + new Date().toISOString() + ". **The stand-in is not Razorpay**: no real `rzp_test_` keys were available. It follows Razorpay's documented rules (Basic auth, order API, checkout and webhook HMAC-SHA256 signatures, refund limits), so these results prove OUR side of the integration. One run with real test keys is still needed to prove Razorpay's servers accept our calls (see the header of `scripts/e2e-razorpay.ts`).", "", `**${rows.length - failed.length}/${rows.length} checks passed.**`, ""];
    let last = ""; for (const r of rows) { if (r.scenario !== last) { md.push("", `## ${r.scenario}`, ""); last = r.scenario; } md.push(`- ${r.ok ? "PASS" : "**FAIL**"} ${r.check}${r.detail ? ` (${r.detail})` : ""}`); }
    fs.writeFileSync("test-results/razorpay-standin.md", md.join("\n") + "\n");
    console.log(`\n${rows.length - failed.length}/${rows.length} checks passed`); if (failed.length) process.exitCode = 1;
  }
})().catch((e) => { console.error(e); process.exit(1); });
