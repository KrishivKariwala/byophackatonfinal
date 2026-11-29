import { describe, expect, it } from "vitest";
import { CATALOG, clientMessagesFor, messagesFor } from "@/lib/i18n/catalog";
import { LOCALES, translate } from "@/lib/i18n/locales";

describe("what the page sends to the browser for the language", () => {
  it("English visitors get nothing extra (the browser already holds the English catalog), the others only their own strings", () => {
    expect(Object.keys(clientMessagesFor("en"))).toHaveLength(0);
    expect(clientMessagesFor("hi")).toBe(CATALOG.hi);
    expect(clientMessagesFor("kn")).toBe(CATALOG.kn);
  });
  it("reads exactly the same text as the full merged dictionary did, for every key in every language (and for plurals)", () => {
    for (const locale of LOCALES) {
      const lean = clientMessagesFor(locale), full = messagesFor(locale);
      for (const key of Object.keys(CATALOG.en)) {
        expect(translate(locale, lean, CATALOG.en, key, { n: 1, price: 5, name: "X" })).toBe(translate(locale, full, CATALOG.en, key, { n: 1, price: 5, name: "X" }));
        expect(translate(locale, lean, CATALOG.en, key, { n: 3 })).toBe(translate(locale, full, CATALOG.en, key, { n: 3 }));
      }
    }
  });
});
