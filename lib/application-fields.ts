/**
 * The questions a vendor or an NGO answers when they register, and how the answers are checked. Pure data and functions (no server code), so the form in the
 * browser and the service on the server use the same rules. Labels are in the translation catalogs under reg.*.
 *
 * Why these questions: an admin has to decide whether this is a real, licensed food business (vendor) or a real, registered organisation that can collect and
 * hand out food safely (NGO). So they ask for the legal licence or registration, how long it has operated, how to reach it, what it will do with the app,
 * and for a signed declaration that the answers are true.
 */
export const VENDOR_TYPES = ["restaurant", "bakery", "cafe", "sweet_shop", "caterer", "cloud_kitchen", "hotel", "other"] as const;
export const NGO_TYPES = ["trust", "society", "section8", "other"] as const;
/** How much the business sells in a month (a band, so nobody has to give an exact figure) and which kind of FSSAI licence it holds: both tell an admin how big it is. */
export const MONTHLY_SALES = ["u1", "1to5", "5to20", "20to100", "o100"] as const;
export const FSSAI_TYPES = ["registration", "state", "central"] as const;
export type Details = Record<string, string | number | boolean>;

export class DetailsError extends Error {
  constructor(public code: string, message: string, public vars?: Record<string, string | number>) { super(message); }
}
/** field names as the form shows them, so an error reads in the person's own language */
const LABEL_KEYS: Record<string, string> = {
  "Business type": "reg.f.businessType", "Years in business": "reg.f.yearsOperating", "Number of outlets": "reg.f.outletCount", "Licence valid until": "reg.f.fssaiExpiry",
  "Website or social page": "reg.f.website", "What you usually have left over": "reg.f.surplusKind", "Portions left per day": "reg.f.surplusPerDay",
  "Staff": "reg.f.staffCount", "Customers a day": "reg.f.dailyCustomers", "People you serve a day": "reg.f.peopleServedPerDay",
  "Type of organisation": "reg.f.orgType", "Year started": "reg.f.yearEstablished", "Who you serve": "reg.f.beneficiaries", "Volunteers or staff who collect": "reg.f.volunteers",
};
const bad = (code: string, message: string, vars?: Record<string, string | number>) => new DetailsError(code, message, vars && typeof vars.label === "string" && LABEL_KEYS[vars.label] ? { ...vars, labelKey: LABEL_KEYS[vars.label] } : vars);

const url = (v: unknown, label: string): string => {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return "";
  if (s.length > 200 || !/^https?:\/\/\S+$/i.test(s)) throw bad("website_invalid", `${label} must start with http:// or https://.`);
  return s;
};
const int = (v: unknown, label: string, min: number, max: number, required: boolean): number | undefined => {
  if (v === undefined || v === null || v === "") { if (required) throw bad("field_required", `${label} is required.`, { label }); return undefined; }
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw bad("number_range", `${label} must be a whole number from ${min} to ${max}.`, { label, min, max });
  return n;
};
const text = (v: unknown, label: string, min: number, max: number, required: boolean): string => {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (!s) { if (required) throw bad("field_required", `${label} is required.`, { label }); return ""; }
  if (s.length < min) throw bad("field_short", `${label} is too short.`, { label, min });
  if (s.length > max) throw bad("field_long", `${label} is too long (max ${max}).`, { label, max });
  return s;
};

/** Checks the registration answers of a vendor. `today` is a YYYY-MM-DD date (the app clock). Returns the cleaned answers to store. */
export function cleanVendorDetails(raw: Record<string, unknown>, today: string): Details {
  const out: Details = {};
  const type = String(raw.businessType ?? "");
  if (!(VENDOR_TYPES as readonly string[]).includes(type)) throw bad("field_required", "Business type is required.", { label: "Business type" });
  out.businessType = type;
  out.yearsOperating = int(raw.yearsOperating, "Years in business", 0, 100, true)!;
  out.outletCount = int(raw.outletCount, "Number of outlets", 1, 500, true)!;
  out.staffCount = int(raw.staffCount, "Staff", 1, 5000, true)!;
  out.dailyCustomers = int(raw.dailyCustomers, "Customers a day", 1, 100000, true)!;
  const sales = String(raw.monthlySales ?? "");
  if (!(MONTHLY_SALES as readonly string[]).includes(sales)) throw bad("field_required", "Monthly sales is required.", { label: "Monthly sales", labelKey: "reg.f.monthlySales" });
  out.monthlySales = sales;
  const kindOfLicence = String(raw.fssaiType ?? "");
  if (!(FSSAI_TYPES as readonly string[]).includes(kindOfLicence)) throw bad("field_required", "Kind of licence is required.", { label: "Kind of licence", labelKey: "reg.f.fssaiType" });
  out.fssaiType = kindOfLicence;
  const licence = String(raw.fssaiExpiry ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(licence) || !Number.isFinite(Date.parse(licence))) throw bad("field_required", "Licence valid until is required.", { label: "Licence valid until" });
  if (licence < today) throw bad("licence_expired", "The food licence has expired. Renew it before registering.");
  out.fssaiExpiry = licence;
  const gstin = String(raw.gstin ?? "").trim().toUpperCase();
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) throw bad("gstin_invalid", "GSTIN must be 15 characters, like 29ABCDE1234F1Z5.");
  if (gstin) out.gstin = gstin;
  const trade = text(raw.tradeLicence, "Shop licence number", 3, 40, false); if (trade) out.tradeLicence = trade;
  const site = url(raw.website, "Website or social page"); if (site) out.website = site;
  const kind = text(raw.surplusKind, "What you usually have left over", 3, 200, true); out.surplusKind = kind;
  const perDay = int(raw.surplusPerDay, "Portions left per day", 1, 5000, true); out.surplusPerDay = perDay!;
  if (raw.declaration !== true) throw bad("reg_declaration_required", "Tick the declaration to register.");
  out.declaration = true;
  return out;
}

/** Same for an NGO. `thisYear` is the current year. */
export function cleanNgoDetails(raw: Record<string, unknown>, thisYear: number): Details {
  const out: Details = {};
  const type = String(raw.orgType ?? "");
  if (!(NGO_TYPES as readonly string[]).includes(type)) throw bad("field_required", "Type of organisation is required.", { label: "Type of organisation" });
  out.orgType = type;
  out.yearEstablished = int(raw.yearEstablished, "Year started", 1800, thisYear, true)!;
  out.beneficiaries = text(raw.beneficiaries, "Who you serve", 3, 200, true);
  out.peopleServedPerDay = int(raw.peopleServedPerDay, "People you serve a day", 1, 100000, true)!;
  out.volunteers = int(raw.volunteers, "Volunteers or staff who collect", 0, 10000, true)!;
  out.headName = text(raw.headName, "Head of the organisation", 2, 60, true);
  const headPhone = String(raw.headPhone ?? "").replace(/\D/g, "").slice(-10);
  if (headPhone.length !== 10) throw bad("head_phone_invalid", "Enter the head of the organisation's 10-digit mobile number.");
  out.headPhone = headPhone;
  const pan = String(raw.panNumber ?? "").trim().toUpperCase();
  if (pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) throw bad("pan_invalid", "A PAN has 10 characters, like ABCDE1234F.");
  if (pan) out.panNumber = pan;
  const darpan = String(raw.darpanId ?? "").trim().toUpperCase();
  if (darpan && !/^[A-Z]{2}\/\d{4}\/\d{7}$/.test(darpan)) throw bad("darpan_invalid", "An NGO Darpan ID looks like KA/2019/0123456.");
  if (darpan) out.darpanId = darpan;
  out.has12A = raw.has12A === true;
  out.hasFcra = raw.hasFcra === true;
  out.hasVehicle = raw.hasVehicle === true;
  out.hasColdStorage = raw.hasColdStorage === true;
  const site = url(raw.website, "Website or social page"); if (site) out.website = site;
  if (raw.declaration !== true) throw bad("reg_declaration_required", "Tick the declaration to register.");
  out.declaration = true;
  return out;
}
