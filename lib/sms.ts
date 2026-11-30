import "server-only";

/**
 * Sending a text message. One place for every SMS the app sends (sign-in codes, order and donation alerts), with the provider chosen by settings, not by code:
 *
 *   SMS_PROVIDER=twilio    TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and either TWILIO_FROM (a number) or TWILIO_MESSAGING_SERVICE_SID
 *   SMS_PROVIDER=msg91     MSG91_AUTH_KEY and MSG91_TEMPLATE_ID (India: an approved DLT template whose variable is the code); sign-in codes only
 *   SMS_PROVIDER=webhook   SMS_WEBHOOK_URL (we POST { to, text, otp? } as JSON; add SMS_WEBHOOK_SECRET to send it back in the x-sms-secret header)
 *   SMS_PROVIDER=console   nothing is sent, the message is printed in the server log (development only)
 *
 * With SMS_PROVIDER unset the provider is picked from whichever of those settings exist. With none of them the app has no SMS at all and sign-in uses the simulated demo code.
 */
export type SmsProvider = "twilio" | "msg91" | "webhook" | "console";

export function smsProvider(): SmsProvider | null {
  const p = (process.env.SMS_PROVIDER || "").toLowerCase();
  if (p === "twilio" || p === "msg91" || p === "webhook" || p === "console") return p;
  const e = process.env;
  if (e.TWILIO_ACCOUNT_SID && e.TWILIO_AUTH_TOKEN && (e.TWILIO_FROM || e.TWILIO_MESSAGING_SERVICE_SID)) return "twilio";
  if (e.MSG91_AUTH_KEY && e.MSG91_TEMPLATE_ID) return "msg91";
  if (e.SMS_WEBHOOK_URL) return "webhook";
  return null;
}
export const smsConfigured = () => smsProvider() !== null;

export class SmsError extends Error { constructor(message: string, public provider: string, public status?: number) { super(message); } }

const post = async (url: string, init: RequestInit & { timeoutMs?: number }) => {
  const { timeoutMs = 8000, ...rest } = init;
  try { return await fetch(url, { ...rest, signal: AbortSignal.timeout(timeoutMs), cache: "no-store" }); }
  catch (e) { throw new SmsError(`could not reach the SMS provider (${(e as Error).name})`, "network"); }
};

/** `to` is a full international number such as +919876543210. `otp` is the code inside the text, for providers that send codes by template (MSG91). Throws SmsError. */
export async function sendSms(to: string, text: string, opts: { otp?: string } = {}): Promise<void> {
  const p = smsProvider();
  if (!p) throw new SmsError("no SMS provider is configured", "none");
  if (p === "console") { console.log(`[sms:console] to ${to}: ${text}`); return; }
  if (p === "webhook") {
    const url = process.env.SMS_WEBHOOK_URL; if (!url) throw new SmsError("SMS_WEBHOOK_URL is not set", p);
    const r = await post(url, { method: "POST", headers: { "Content-Type": "application/json", ...(process.env.SMS_WEBHOOK_SECRET ? { "x-sms-secret": process.env.SMS_WEBHOOK_SECRET } : {}) }, body: JSON.stringify({ to, text, ...(opts.otp ? { otp: opts.otp } : {}) }) });
    if (!r.ok) throw new SmsError(`the SMS webhook answered ${r.status}`, p, r.status);
    return;
  }
  if (p === "twilio") {
    const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: tok, TWILIO_FROM: from, TWILIO_MESSAGING_SERVICE_SID: svc } = process.env;
    if (!sid || !tok || !(from || svc)) throw new SmsError("Twilio settings are incomplete", p);
    const body = new URLSearchParams({ To: to, Body: text }); if (svc) body.set("MessagingServiceSid", svc); else body.set("From", from!);
    const base = process.env.TWILIO_API_BASE || "https://api.twilio.com";
    const r = await post(`${base}/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, { method: "POST", headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" }, body });
    if (!r.ok) {
      // Twilio's own error number says why (21608: trial account, number not verified; 21606/21659: the "From" is not a Twilio number). Only the number is logged.
      const code = Number(((await r.json().catch(() => ({}))) as { code?: unknown }).code) || 0;
      throw new SmsError(`Twilio answered ${r.status}${code ? ` (error ${code}, see twilio.com/docs/api/errors/${code})` : ""}`, p, r.status);
    }
    return;
  }
  if (p === "msg91") {
    const { MSG91_AUTH_KEY: key, MSG91_TEMPLATE_ID: tpl } = process.env;
    if (!key || !tpl) throw new SmsError("MSG91 settings are incomplete", p);
    if (!opts.otp) { console.log(`[sms:msg91-skipped] only sign-in codes go through MSG91; not sent to ${to}`); return; }
    const base = process.env.MSG91_API_BASE || "https://control.msg91.com";
    const q = new URLSearchParams({ template_id: tpl, mobile: to.replace(/^\+/, ""), authkey: key, otp: opts.otp });
    const r = await post(`${base}/api/v5/otp?${q}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    const j = await r.json().catch(() => ({} as { type?: string }));
    if (!r.ok || (j as { type?: string }).type === "error") throw new SmsError(`MSG91 answered ${r.status}`, p, r.status);
    return;
  }
}
