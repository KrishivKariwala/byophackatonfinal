import en from "./messages/en.json";
import hi from "./messages/hi.json";
import kn from "./messages/kn.json";
import type { Locale, Messages } from "./locales";

export const CATALOG: Record<Locale, Messages> = { en, hi, kn };
/** The dictionary a client needs for one locale: English underneath, the locale's own strings on top (per-key fallback). */
export const messagesFor = (locale: Locale): Messages => (locale === "en" ? CATALOG.en : { ...CATALOG.en, ...CATALOG[locale] });

/**
 * What the page sends to the browser for one locale. The browser already holds the whole English catalog in its code (components/I18n.tsx imports it), and a missing key falls
 * back to English per key, so English visitors need nothing sent at all (127 KB less on every page and on every refresh) and the others only their own strings.
 */
export const clientMessagesFor = (locale: Locale): Messages => (locale === "en" ? {} : CATALOG[locale]);
