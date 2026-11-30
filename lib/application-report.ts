import { isPinned } from "./geo";
import type { Ngo, Outlet, Vendor } from "./types";

/**
 * What the admin's registration report says, in order: sections of label / answer pairs. Pure (no I/O); labels and values are translation keys or plain
 * answers, so the page renders them in the reader's language. Empty answers are kept and shown as "not given": a report must show what is missing.
 */
export type ReportValue =
  | { kind: "text"; text: string }
  | { kind: "key"; key: string }
  | { kind: "number"; n: number }
  | { kind: "yes"; yes: boolean }
  | { kind: "none" };
export interface ReportRow { label: string; value: ReportValue }
export interface ReportSection { id: string; title: string; rows: ReportRow[] }

const text = (v: unknown): ReportValue => (v === undefined || v === null || String(v).trim() === "" ? { kind: "none" } : { kind: "text", text: String(v) });
const num = (v: unknown): ReportValue => (v === undefined || v === null || v === "" ? { kind: "none" } : { kind: "number", n: Number(v) });
const yes = (v: unknown): ReportValue => (typeof v === "boolean" ? { kind: "yes", yes: v } : { kind: "none" });
const pick = (prefix: string, v: unknown): ReportValue => (v ? { kind: "key", key: `${prefix}.${v}` } : { kind: "none" });
const row = (label: string, value: ReportValue): ReportRow => ({ label, value });
const spot = (p?: { lat: number; lng: number; geo?: string }): ReportValue =>
  p && isPinned(p) ? { kind: "text", text: `${Number(p.lat).toFixed(5)}, ${Number(p.lng).toFixed(5)}` } : { kind: "key", key: "rdoc.spotNone" };

export function ngoSections(n: Ngo, areaKey: ReportValue): ReportSection[] {
  const d = n.details ?? {};
  return [
    { id: "org", title: "rdoc.sec.org", rows: [
      row("onb.f.orgName", text(n.orgName)), row("reg.f.orgType", pick("reg.type", d.orgType)), row("reg.f.yearEstablished", text(d.yearEstablished)),
      row("onb.f.registrationNumber", text(n.registrationNumber)), row("reg.f.panNumber", text(d.panNumber)), row("reg.f.darpanId", text(d.darpanId)),
      row("reg.f.has12A", yes(d.has12A)), row("reg.f.hasFcra", yes(d.hasFcra)),
      row("onb.f.eightyGNumber", text(n.eightyG ? `${n.eightyG.number} · ${n.eightyG.validUntil}` : "")), row("reg.f.website", text(d.website)),
    ] },
    { id: "people", title: "rdoc.sec.people", rows: [
      row("onb.f.contactPerson", text(n.contactPerson)), row("rr.f.phone", text(n.phone)), row("rr.f.email", text(n.email)),
      row("reg.f.headName", text(d.headName)), row("reg.f.headPhone", text(d.headPhone)),
    ] },
    { id: "reach", title: "rdoc.sec.reach", rows: [
      row("onb.f.collectionAddress", text(n.address)), row("rr.f.area", areaKey), row("rdoc.spot", spot(n)), row("onb.f.serviceAreaKm", num(n.serviceAreaKm)),
      row("reg.f.beneficiaries", text(d.beneficiaries)), row("reg.f.peopleServedPerDay", num(d.peopleServedPerDay)),
    ] },
    { id: "capacity", title: "rdoc.sec.capacity", rows: [
      row("onb.f.capacityMeals", num(n.capacityMeals)), row("reg.f.volunteers", num(d.volunteers)), row("reg.f.hasVehicle", yes(d.hasVehicle)), row("reg.f.hasColdStorage", yes(d.hasColdStorage)),
      row("onb.f.handling", text(n.handlingArrangements)), row("onb.f.fssaiInfo", text(n.fssaiInfo)),
    ] },
  ];
}

export function vendorSections(v: Vendor, outlet: Outlet | undefined, areaKey: ReportValue): ReportSection[] {
  const d = v.details ?? {};
  return [
    { id: "org", title: "rdoc.sec.business", rows: [
      row("rerr.f.businessName", text(v.businessName)), row("reg.f.businessType", pick("reg.type", d.businessType)), row("reg.f.yearsOperating", num(d.yearsOperating)),
      row("reg.f.outletCount", num(d.outletCount)), row("reg.f.staffCount", num(d.staffCount)), row("reg.f.dailyCustomers", num(d.dailyCustomers)),
      row("reg.f.monthlySales", pick("reg.opt.monthlySales", d.monthlySales)), row("reg.f.website", text(d.website)),
    ] },
    { id: "people", title: "rdoc.sec.people", rows: [row("rr.f.contactName", text(v.contactName)), row("rr.f.phone", text(v.phone)), row("rr.f.email", text(v.email))] },
    { id: "reach", title: "rdoc.sec.location", rows: [
      row("rr.f.address", text(outlet?.address)), row("rr.f.area", areaKey), row("rdoc.spot", spot(outlet)), row("rr.f.hours", text(v.operatingHours)),
    ] },
    { id: "licence", title: "rdoc.sec.licence", rows: [
      row("onb.f.fssaiNumber", text(v.fssaiNumber)), row("reg.f.fssaiType", pick("reg.opt.fssaiType", d.fssaiType)), row("reg.f.fssaiExpiry", text(d.fssaiExpiry)),
      row("reg.f.gstin", text(d.gstin)), row("reg.f.tradeLicence", text(d.tradeLicence)),
    ] },
    { id: "capacity", title: "rdoc.sec.surplus", rows: [row("onb.f.payoutUpi", text(v.payoutUpi)), row("reg.f.surplusKind", text(d.surplusKind)), row("reg.f.surplusPerDay", num(d.surplusPerDay))] },
  ];
}

/** a short, readable reference for the report: REG-NGO-1A2B3C */
export const reportRef = (kind: "vendor" | "ngo", id: string) => `REG-${kind === "ngo" ? "NGO" : "VEN"}-${id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`;
