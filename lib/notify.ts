import type { TxContext } from "./store";
import type { DB, NotificationType } from "./types";
import { newId } from "./crypto";
import { CATALOG } from "./i18n/catalog";
import { translate, type Vars } from "./i18n/locales";
import { sendSms, smsConfigured } from "./sms";
import { toE164 } from "./phone";

/**
 * The single entry point every feature uses to notify a user.
 *  - Always writes a row to `notifications` (user_id, type, payload, sent_at, read_at) inside the caller's transaction.
 *  - After the transaction commits, best-effort Expo push to the user's registered devices (EXPO_PUSH_ENABLED=true).
 *  - SMS is optional and behind SMS_ENABLED=true; it goes through whichever provider lib/sms.ts is set up with (Twilio, MSG91 sign-in codes only, a webhook, or the log).
 * Delivery failures never roll back or fail the business operation.
 */
export function sendNotification(
  tx: TxContext,
  userId: string,
  type: NotificationType,
  text: string,
  payload: Record<string, unknown> = {},
  i18n?: { key: string; vars?: Vars },
) {
  const at = new Date(tx.now).toISOString();
  tx.db.notifications.push({ id: newId("nt"), userId, type, text, payload, at, read: false, ...(i18n ? { key: i18n.key, vars: i18n.vars } : {}) });
  const tokens = tx.db.pushTokens.filter((p) => p.userId === userId).map((p) => p.token);
  const phone = tx.db.profiles.find((p) => p.id === userId)?.phone;
  if (tokens.length && process.env.EXPO_PUSH_ENABLED === "true") tx.afterCommit(() => deliverPush(tokens, text, { type, ...payload }));
  if (phone && process.env.SMS_ENABLED === "true") tx.afterCommit(() => deliverSms(phone, text));
}

/** The English wording of notification `notif.<key>` (push/SMS and the stored `text` stay English; readers get their own language from key + vars). */
export function notificationText(key: string, vars?: Vars): string {
  return translate("en", CATALOG.en, CATALOG.en, `notif.${key}`, vars);
}

/** Like sendNotification, but from a catalog key: stores `key` + `vars` next to the English text. */
export function sendNotificationT(tx: TxContext, userId: string, type: NotificationType, key: string, vars: Vars = {}, payload: Record<string, unknown> = {}) {
  sendNotification(tx, userId, type, notificationText(key, vars), payload, { key, vars });
}

async function deliverPush(tokens: string[], body: string, data: Record<string, unknown>) {
  const res = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(tokens.map((to) => ({ to, title: "Save a Plate", body, data, sound: "default" }))),
  });
  if (!res.ok) console.error("Expo push failed", res.status);
}

async function deliverSms(phone: string, text: string) {
  if (!smsConfigured()) { console.log(`[sms:disabled-no-provider] ${phone}: ${text}`); return; }
  try { await sendSms(toE164(phone) ?? phone, text); } catch (e) { console.error("SMS failed:", (e as Error).message); }
}

/** Read-side helper (no mutation). */
export function unreadCount(db: DB, userId: string) {
  return db.notifications.filter((n) => n.userId === userId && !n.read).length;
}
