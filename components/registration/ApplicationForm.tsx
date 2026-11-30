"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2 } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import { NEIGHBOURHOODS, areasIn, inIndia, isArea } from "@/lib/geo";
import { LocationPicker, type PickedPlace } from "./LocationPicker";
import { FSSAI_TYPES, MONTHLY_SALES, NGO_TYPES, VENDOR_TYPES } from "@/lib/application-fields";

export type ApplicationInit = Record<string, string | number | boolean | string[] | undefined>;

/**
 * The registration questions, in sections. A vendor answers about the business and its food licence; an NGO about the organisation, its registration and how it
 * will collect food. The admin reads exactly these answers to verify them, so every question is there for a reason (see lib/application-fields.ts).
 * Sending again after "more details needed" uses the same form. Once verified it is read-only.
 */
export function ApplicationForm({ kind, init, locked }: { kind: "vendor" | "ngo"; init: ApplicationInit; locked?: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const [f, setF] = useState<ApplicationInit>(init);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [upErr, setUpErr] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const docsKey = kind === "vendor" ? "documents" : "registrationDocs";
  const docs = (f[docsKey] as string[]) ?? [];
  // the area is never assumed: it is picked, or filled from the address when the address names exactly one area
  const hood = isArea(f.neighbourhood) ? f.neighbourhood : "";
  const [areaPicked, setAreaPicked] = useState(isArea(init.neighbourhood));
  const initGeo = init.geo === "pin" || init.geo === "gps" ? init.geo : null;
  const [place, setPlace] = useState<PickedPlace | null>(initGeo && inIndia(Number(init.lat), Number(init.lng)) ? { lat: Number(init.lat), lng: Number(init.lng), geo: initGeo, forAddress: String(init.address ?? "").trim() } : null);
  const set = (k: string, v: ApplicationInit[string]) => setF((x) => ({ ...x, [k]: v }));
  const str = (k: string) => String(f[k] ?? "");
  const setAddress = (v: string) => setF((x) => { const named = areasIn(v); return { ...x, address: v, ...(areaPicked ? {} : { neighbourhood: named.length === 1 ? named[0] : "" }) }; });

  const upload = async (file: File): Promise<string> => {
    const fd = new FormData(); fd.set("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const j = await res.json().catch(() => ({ ok: false, error: t("onb.uploadFailed") }));
    if (!j.ok) throw new Error(j.error);
    return j.data.url as string;
  };
  const addDocs = async (list: FileList | null) => {
    if (!list?.length) return;
    setUpErr(null); setUploading(true);
    try { const urls: string[] = []; for (const file of Array.from(list).slice(0, 6 - docs.length)) urls.push(await upload(file)); set(docsKey, [...docs, ...urls]); }
    catch (e) { setUpErr((e as Error).message); } finally { setUploading(false); }
  };
  const addLogo = async (file?: File) => { if (!file) return; setUpErr(null); try { set("logoUrl", await upload(file)); } catch (e) { setUpErr((e as Error).message); } };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (!hood) { setMsg({ ok: false, text: t("reg.chooseArea") }); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    setBusy(true);
    const c = NEIGHBOURHOODS[hood];
    const num = (k: string) => (str(k).trim() === "" ? undefined : Number(str(k)));
    // a confirmed spot (still matching the address as typed) is sent as it is; otherwise only the area's centre, with no claim that it is the shop
    const pinned = place && place.forAddress === str("address").trim() ? place : null;
    const core = { phone: str("phone"), email: str("email"), address: str("address"), neighbourhood: hood, lat: pinned ? pinned.lat : c.lat, lng: pinned ? pinned.lng : c.lng, ...(pinned ? { geo: pinned.geo } : {}) };
    const body = kind === "vendor"
      ? { ...core, businessName: str("businessName"), contactName: str("contactName"), fssaiNumber: str("fssaiNumber").replace(/\s/g, ""), operatingHours: str("operatingHours"), payoutUpi: str("payoutUpi"), documents: docs, payAtPickup: !!f.payAtPickup, logoUrl: (f.logoUrl as string) || undefined,
          details: { businessType: str("businessType"), yearsOperating: num("yearsOperating"), outletCount: num("outletCount"), staffCount: num("staffCount"), dailyCustomers: num("dailyCustomers"), monthlySales: str("monthlySales"), fssaiType: str("fssaiType"), tradeLicence: str("tradeLicence"), fssaiExpiry: str("fssaiExpiry"), gstin: str("gstin"), website: str("website"), surplusKind: str("surplusKind"), surplusPerDay: num("surplusPerDay"), declaration: !!f.declaration } }
      : { ...core, orgName: str("orgName"), contactPerson: str("contactPerson"), serviceAreaKm: num("serviceAreaKm") ?? 5, capacityMeals: num("capacityMeals"), handlingArrangements: str("handlingArrangements"), fssaiInfo: str("fssaiInfo"), registrationNumber: str("registrationNumber"), eightyGNumber: str("eightyGNumber"), eightyGValidUntil: str("eightyGValidUntil"), registrationDocs: docs,
          details: { orgType: str("orgType"), yearEstablished: num("yearEstablished"), beneficiaries: str("beneficiaries"), peopleServedPerDay: num("peopleServedPerDay"), volunteers: num("volunteers"), headName: str("headName"), headPhone: str("headPhone"), panNumber: str("panNumber"), darpanId: str("darpanId"), has12A: !!f.has12A, hasFcra: !!f.hasFcra, hasVehicle: !!f.hasVehicle, hasColdStorage: !!f.hasColdStorage, website: str("website"), declaration: !!f.declaration } };
    try { await api(`/api/${kind}/onboarding`, body); setMsg({ ok: true, text: t("reg.sent") }); router.refresh(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    catch (er) { setMsg({ ok: false, text: (er as Error).message }); }
    finally { setBusy(false); }
  };

  const section = (id: string, n: number, title: string, help: string, body: React.ReactNode) => (
    <section className="card flex flex-col gap-4 p-5" aria-labelledby={`af-${id}`}>
      <div><h2 id={`af-${id}`} className="editorial text-2xl"><span className="mr-2 text-tomato">{n}.</span>{title}</h2><p className="text-sm text-muted">{help}</p></div>
      {body}
    </section>
  );
  const field = (label: string, input: React.ReactNode, hint?: string, wide = false) => <label className={`label ${wide ? "sm:col-span-2" : ""}`}>{label}{input}{hint && <span className="font-normal">{hint}</span>}</label>;
  const text = (k: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => <input className="input" value={str(k)} onChange={(e) => set(k, e.target.value)} {...extra} />; // (extra may replace onChange)
  const numeric = (k: string, max = 6) => <input className="input" inputMode="numeric" value={str(k)} onChange={(e) => set(k, e.target.value.replace(/\D/g, "").slice(0, max))} />;
  const check = (k: string, label: string) => <label className="flex min-h-[44px] items-center gap-3 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-tomato" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} />{label}</label>;
  const files = (label: string, hint: string, urls: string[], remove: (u: string) => void, add: (l: FileList | null) => void, accept: string, many: boolean) => (
    <div className="sm:col-span-2"><p className="label">{label}</p>
      <p className="text-xs text-muted">{hint}</p>
      {urls.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{urls.map((u, i) => (<li key={u} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold"><a href={u} target="_blank" rel="noopener noreferrer" className="underline">{t("reg.file", { n: i + 1 })}</a>{!locked && <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand" aria-label={t("reg.removeFile", { n: i + 1 })} onClick={() => remove(u)}><Trash2 size={14} aria-hidden="true" /></button>}</li>))}</ul>}
      {!locked && <label className="btn-quiet mt-2 !min-h-[48px] w-fit cursor-pointer"><ImagePlus size={18} aria-hidden="true" />{uploading ? t("rr.uploading") : t("reg.addFile")}<input type="file" accept={accept} multiple={many} className="sr-only" disabled={uploading} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label>}
    </div>
  );
  const areaField = field(t("rr.f.area"), <select className="input" required value={hood} onChange={(e) => { setAreaPicked(e.target.value !== ""); set("neighbourhood", e.target.value); }}><option value="">{t("reg.choose")}</option>{Object.keys(NEIGHBOURHOODS).map((h) => <option key={h} value={h}>{hoodLabel(t, h)}</option>)}</select>);
  const placeField = <LocationPicker address={str("address")} area={hood ? hoodLabel(t, hood) : ""} value={place} disabled={locked} onChange={setPlace} />;
  const declaration = section("declare", kind === "vendor" ? 6 : 5, t("reg.sec.declare"), t("reg.sec.declareHelp"), check("declaration", t(kind === "vendor" ? "reg.declareVendor" : "reg.declareNgo")));

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-xl border p-4 text-sm font-semibold ${msg.ok ? "border-veg bg-[#E6F2E9] text-veg" : "border-tomato bg-white text-tomato"}`}>{msg.text}</p>}
      <fieldset disabled={locked} className="flex flex-col gap-5">
        {kind === "vendor" ? <>
          {section("biz", 1, t("reg.sec.business"), t("reg.sec.businessHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("rerr.f.businessName"), text("businessName", { required: true, maxLength: 80, autoComplete: "organization" }))}
              {field(t("reg.f.businessType"), <select className="input" value={str("businessType")} onChange={(e) => set("businessType", e.target.value)}><option value="">{t("reg.choose")}</option>{VENDOR_TYPES.map((x) => <option key={x} value={x}>{t(`reg.type.${x}`)}</option>)}</select>)}
              {field(t("reg.f.yearsOperating"), numeric("yearsOperating", 3))}
              {field(t("reg.f.outletCount"), numeric("outletCount", 3))}
              {field(t("reg.f.staffCount"), numeric("staffCount", 4))}
              {field(t("reg.f.dailyCustomers"), numeric("dailyCustomers", 6), t("reg.f.dailyCustomersHint"))}
              {field(t("reg.f.monthlySales"), <select className="input" value={str("monthlySales")} onChange={(e) => set("monthlySales", e.target.value)}><option value="">{t("reg.choose")}</option>{MONTHLY_SALES.map((x) => <option key={x} value={x}>{t(`reg.opt.monthlySales.${x}`)}</option>)}</select>, t("reg.f.monthlySalesHint"), true)}
              {field(t("rr.f.contactName"), text("contactName", { autoComplete: "name" }))}
              {field(t("rr.f.email"), text("email", { type: "email", autoComplete: "email" }))}
              {field(t("reg.f.website"), text("website", { type: "url", inputMode: "url", placeholder: "https://" }), t("reg.f.websiteHint"), true)}
            </div>
          ))}
          {section("loc", 2, t("reg.sec.location"), t("reg.sec.locationHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("rr.f.address"), text("address", { maxLength: 200, autoComplete: "street-address", onChange: (e) => setAddress(e.target.value) }), undefined, true)}
              {areaField}
              {placeField}
              {field(t("rr.f.hours"), text("operatingHours", { maxLength: 80, placeholder: "10:00-23:00" }))}
              <div className="sm:col-span-2">{check("payAtPickup", t("onb.acceptPap"))}</div>
            </div>
          ))}
          {section("licence", 3, t("reg.sec.licence"), t("reg.sec.licenceHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("onb.f.fssaiNumber"), text("fssaiNumber", { inputMode: "numeric", maxLength: 20 }), t("reg.f.fssaiHint"))}
              {field(t("reg.f.fssaiType"), <select className="input" value={str("fssaiType")} onChange={(e) => set("fssaiType", e.target.value)}><option value="">{t("reg.choose")}</option>{FSSAI_TYPES.map((x) => <option key={x} value={x}>{t(`reg.opt.fssaiType.${x}`)}</option>)}</select>, t("reg.f.fssaiTypeHint"))}
              {field(t("reg.f.fssaiExpiry"), text("fssaiExpiry", { type: "date" }))}
              {field(t("reg.f.gstin"), text("gstin", { maxLength: 15, className: "input uppercase" }), t("reg.f.gstinHint"))}
              {field(t("reg.f.tradeLicence"), text("tradeLicence", { maxLength: 40 }), t("reg.f.tradeLicenceHint"))}
              {files(t("reg.f.licenceFile"), t("reg.f.licenceFileHint"), docs, (u) => set(docsKey, docs.filter((x) => x !== u)), addDocs, "image/jpeg,image/png,image/webp,application/pdf", true)}
            </div>
          ))}
          {section("pay", 4, t("reg.sec.payout"), t("reg.sec.payoutHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">{field(t("onb.f.payoutUpi"), text("payoutUpi", { maxLength: 60, placeholder: "name@bank" }))}
              <div>{files(t("onb.logo"), t("reg.f.logoHint"), f.logoUrl ? [f.logoUrl as string] : [], () => set("logoUrl", undefined), (l) => addLogo(l?.[0]), "image/jpeg,image/png,image/webp", false)}</div></div>
          ))}
          {section("surplus", 5, t("reg.sec.surplus"), t("reg.sec.surplusHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("reg.f.surplusKind"), text("surplusKind", { maxLength: 200 }), t("reg.f.surplusKindHint"), true)}
              {field(t("reg.f.surplusPerDay"), numeric("surplusPerDay", 4))}
            </div>
          ))}
        </> : <>
          {section("org", 1, t("reg.sec.org"), t("reg.sec.orgHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("onb.f.orgName"), text("orgName", { maxLength: 80, autoComplete: "organization" }))}
              {field(t("reg.f.orgType"), <select className="input" value={str("orgType")} onChange={(e) => set("orgType", e.target.value)}><option value="">{t("reg.choose")}</option>{NGO_TYPES.map((x) => <option key={x} value={x}>{t(`reg.type.${x}`)}</option>)}</select>)}
              {field(t("reg.f.yearEstablished"), numeric("yearEstablished", 4))}
              {field(t("onb.f.registrationNumber"), text("registrationNumber", { maxLength: 60 }), t("reg.f.regHint"))}
              {field(t("reg.f.panNumber"), text("panNumber", { maxLength: 10, className: "input uppercase" }), t("reg.f.panHint"))}
              {field(t("reg.f.darpanId"), text("darpanId", { maxLength: 20, className: "input uppercase" }), t("reg.f.darpanHint"))}
              <div className="flex flex-col sm:col-span-2">{check("has12A", t("reg.f.has12A"))}{check("hasFcra", t("reg.f.hasFcra"))}</div>
              {field(t("reg.f.headName"), text("headName", { maxLength: 60 }), t("reg.f.headHint"))}
              {field(t("reg.f.headPhone"), text("headPhone", { type: "tel", inputMode: "tel", maxLength: 16, autoComplete: "off" }), t("reg.f.headPhoneHint"))}
              {field(t("onb.f.contactPerson"), text("contactPerson", { autoComplete: "name" }))}
              {field(t("rr.f.email"), text("email", { type: "email", autoComplete: "email" }))}
              {field(t("reg.f.website"), text("website", { type: "url", inputMode: "url", placeholder: "https://" }), t("reg.f.websiteHint"), true)}
            </div>
          ))}
          {section("reach", 2, t("reg.sec.reach"), t("reg.sec.reachHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("onb.f.collectionAddress"), text("address", { maxLength: 200, autoComplete: "street-address", onChange: (e) => setAddress(e.target.value) }), undefined, true)}
              {areaField}
              {placeField}
              {field(t("onb.f.serviceAreaKm"), numeric("serviceAreaKm", 3))}
              {field(t("reg.f.beneficiaries"), text("beneficiaries", { maxLength: 200 }), t("reg.f.beneficiariesHint"), true)}
              {field(t("reg.f.peopleServedPerDay"), numeric("peopleServedPerDay", 6))}
            </div>
          ))}
          {section("cap", 3, t("reg.sec.capacity"), t("reg.sec.capacityHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {field(t("onb.f.capacityMeals"), numeric("capacityMeals", 5))}
              {field(t("reg.f.volunteers"), numeric("volunteers", 5))}
              {field(t("onb.f.handling"), text("handlingArrangements", { maxLength: 300 }), t("reg.f.handlingHint"), true)}
              <div className="flex flex-col sm:col-span-2">{check("hasVehicle", t("reg.f.hasVehicle"))}{check("hasColdStorage", t("reg.f.hasColdStorage"))}</div>
            </div>
          ))}
          {section("docs", 4, t("reg.sec.docs"), t("reg.sec.docsHelp"), (
            <div className="grid gap-3 sm:grid-cols-2">
              {files(t("reg.f.regFile"), t("reg.f.regFileHint"), docs, (u) => set(docsKey, docs.filter((x) => x !== u)), addDocs, "image/jpeg,image/png,image/webp,application/pdf", true)}
              {field(t("onb.f.eightyGNumber"), text("eightyGNumber", { maxLength: 40 }), t("onb.eightyGHelp"))}
              {field(t("onb.eightyGUntil"), text("eightyGValidUntil", { type: "date" }))}
              {field(t("onb.f.fssaiInfo"), text("fssaiInfo", { maxLength: 200 }), undefined, true)}
            </div>
          ))}
        </>}
        {declaration}
        {upErr && <p role="alert" className="text-sm font-semibold text-tomato">{upErr}</p>}
        {!locked && <div className="flex flex-col gap-2 rounded-xl bg-cream p-5"><p className="text-sm font-semibold text-burgundy">{t("reg.submitExplain")}</p><button className="btn-primary !min-h-[52px] w-fit !px-8 text-base" disabled={busy || uploading}>{busy ? t("onb.submitting") : t("reg.submit")}</button></div>}
      </fieldset>
      {locked && <p className="text-sm font-semibold text-veg">{t("onb.locked")}</p>}
    </form>
  );
}
