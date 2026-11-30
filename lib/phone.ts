/** Phone numbers. One number = one account per side (customer, vendor, NGO), so every comparison goes through here. Pure (no server-only code), so tests and the browser can use it too. */

/** The key two spellings of the same number share: its last 10 digits ("+91 98765 43210" and "9876543210" are the same person). */
export function normalizePhone(s: string): string {
  const d = (s || "").replace(/\D/g, "");
  return d.length > 10 ? d.slice(-10) : d;
}

/**
 * A full international number for sending a text, or null when it cannot be one. A bare 10-digit number is Indian (+91) and must be a mobile (starts with 6 to 9);
 * "91XXXXXXXXXX" and "+91 XXXXX XXXXX" are read as Indian too; any other country code is kept as typed (8 to 15 digits).
 */
export function toE164(raw: string): string | null {
  const t = (raw || "").trim();
  const plus = t.startsWith("+");
  const d = t.replace(/\D/g, "");
  if (!d) return null;
  const indian = (n: string) => (/^[6-9]\d{9}$/.test(n) ? `+91${n}` : null);
  if (!plus && d.length === 10) return indian(d);
  if (!plus && d.length === 12 && d.startsWith("91")) return indian(d.slice(2));
  if (!plus && d.length === 11 && d.startsWith("0")) return indian(d.slice(1));
  if (plus && d.startsWith("91")) return d.length === 12 ? indian(d.slice(2)) : null;
  if (plus && d.length >= 8 && d.length <= 15) return `+${d}`;
  return null;
}
