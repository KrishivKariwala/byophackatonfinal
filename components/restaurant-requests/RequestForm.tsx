"use client";
/* eslint-disable @next/next/no-img-element -- the pictures are private uploads served by our own route */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import { NEIGHBOURHOODS } from "@/lib/geo";
import { REQUEST_FONT_FEELS, REQUEST_LIMITS as L, REQUEST_ROOMS, REQUEST_STYLES } from "@/lib/restaurant-request-options";
import type { RestaurantRequest } from "@/lib/types";

interface FormState {
  restaurantName: string; tagline: string; cuisine: string;
  branchName: string; address: string; neighbourhood: string; hours: string;
  contactName: string; phone: string; email: string; bestTime: string;
  styles: string[]; colors: string[]; fontFeel: string; room: string; mood: string; links: string[]; logoUrl: string;
  photos: string[];
  menu: { name: string; price: string; veg: boolean; description: string }[];
  fssaiNumber: string; fssaiExpiry: string; gstin: string; documents: string[]; declared: boolean;
}
const blankItem = () => ({ name: "", price: "", veg: true, description: "" });
const blank = (ownerName: string, phone: string): FormState => ({
  restaurantName: "", tagline: "", cuisine: "", branchName: "", address: "", neighbourhood: "Indiranagar", hours: "",
  contactName: ownerName, phone, email: "", bestTime: "", styles: [], colors: [], fontFeel: "", room: "", mood: "", links: [""], logoUrl: "", photos: [], menu: [blankItem()], fssaiNumber: "", fssaiExpiry: "", gstin: "", documents: [], declared: false,
});
const fromRequest = (r: RestaurantRequest): FormState => ({
  restaurantName: r.restaurantName, tagline: r.tagline ?? "", cuisine: r.cuisine ?? "", branchName: r.branch.name, address: r.branch.address, neighbourhood: r.branch.neighbourhood, hours: r.branch.hours ?? "",
  contactName: r.contact.name, phone: r.contact.phone, email: r.contact.email ?? "", bestTime: r.contact.bestTime ?? "",
  styles: r.theme.styles, colors: r.theme.colors, fontFeel: r.theme.fontFeel ?? "", room: r.theme.room ?? "", mood: r.theme.mood ?? "", links: r.theme.links.length ? r.theme.links : [""], logoUrl: r.theme.logoUrl ?? "",
  photos: r.photos, menu: r.menu.length ? r.menu.map((m) => ({ name: m.name, price: String(m.price), veg: m.veg, description: m.description ?? "" })) : [blankItem()],
  fssaiNumber: r.licence?.fssaiNumber ?? "", fssaiExpiry: r.licence?.fssaiExpiry ?? "", gstin: r.licence?.gstin ?? "", documents: r.documents ?? [], declared: !!r.declared,
});

/**
 * "Add a restaurant": the registration a vendor sends to the admins, like a charity's: the restaurant, its first branch, who to contact, the food licence and
 * certificate, a declaration, and (optional) photos, menu and the look they want. Nothing is listed when it is sent; an admin reviews it first and can open it
 * as a report. The same form edits a request the admin sent back.
 */
export function RequestForm({ ownerName, ownerPhone, existing }: { ownerName: string; ownerPhone: string; existing?: RestaurantRequest }) {
  const { t } = useT();
  const router = useRouter();
  const [f, setF] = useState<FormState>(() => (existing ? fromRequest(existing) : blank(ownerName, ownerPhone)));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [upErr, setUpErr] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((x) => ({ ...x, [k]: v }));

  const upload = async (file: File): Promise<string> => {
    const fd = new FormData(); fd.set("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const j = await res.json().catch(() => ({ ok: false, error: t("onb.uploadFailed") }));
    if (!j.ok) throw new Error(j.error);
    return j.data.url as string;
  };
  const addPhotos = async (list: FileList | null) => {
    if (!list?.length) return;
    setUpErr(null); setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(list).slice(0, L.photosMax - f.photos.length)) urls.push(await upload(file));
      setF((x) => ({ ...x, photos: [...x.photos, ...urls] }));
    } catch (e) { setUpErr((e as Error).message); } finally { setUploading(false); }
  };
  const addDocs = async (list: FileList | null) => {
    if (!list?.length) return;
    setUpErr(null); setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(list).slice(0, L.documentsMax - f.documents.length)) urls.push(await upload(file));
      setF((x) => ({ ...x, documents: [...x.documents, ...urls] }));
    } catch (e) { setUpErr((e as Error).message); } finally { setUploading(false); }
  };
  const addLogo = async (file?: File) => { if (!file) return; setUpErr(null); try { set("logoUrl", await upload(file)); } catch (e) { setUpErr((e as Error).message); } };
  const toggle = (k: "styles", v: string) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : x[k].length < L.styles ? [...x[k], v] : x[k] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    const request = {
      restaurantName: f.restaurantName, tagline: f.tagline, cuisine: f.cuisine,
      branch: { name: f.branchName, address: f.address, neighbourhood: f.neighbourhood, hours: f.hours },
      contact: { name: f.contactName, phone: f.phone, email: f.email, bestTime: f.bestTime },
      theme: { styles: f.styles, colors: f.colors, fontFeel: f.fontFeel, room: f.room, mood: f.mood, links: f.links.filter((l) => l.trim()), logoUrl: f.logoUrl || undefined },
      photos: f.photos,
      menu: f.menu.filter((m) => m.name.trim() || m.price.trim()).map((m) => ({ name: m.name, price: Number(m.price), veg: m.veg, description: m.description })),
      licence: { fssaiNumber: f.fssaiNumber, fssaiExpiry: f.fssaiExpiry, gstin: f.gstin }, documents: f.documents, declared: f.declared,
    };
    try {
      const r = existing ? await api<RestaurantRequest>(`/api/restaurant-requests/${existing.id}`, { request, note }, "PATCH") : await api<RestaurantRequest>("/api/restaurant-requests", request);
      router.push(`/v/restaurants/requests/${r.id}`); router.refresh();
    } catch (er) { setErr((er as Error).message); setBusy(false); window.scrollTo({ top: 0, behavior: "smooth" }); }
  };

  const section = (id: string, n: number, title: string, help: string, body: React.ReactNode) => (
    <section className="card flex flex-col gap-4 p-5" aria-labelledby={`rf-${id}`}>
      <div><h2 id={`rf-${id}`} className="editorial text-2xl"><span className="mr-2 text-tomato">{n}.</span>{title}</h2><p className="text-sm text-muted">{help}</p></div>
      {body}
    </section>
  );
  const field = (label: string, input: React.ReactNode, hint?: string) => <label className="label">{label}{input}{hint && <span className="font-normal">{hint}</span>}</label>;
  const chip = (on: boolean) => `inline-flex min-h-[44px] items-center rounded-full border-2 px-4 text-sm font-bold transition ${on ? "border-tomato bg-tomato text-white" : "border-line bg-white text-ink hover:border-tomato"}`;

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      {err && <p role="alert" className="rounded-xl border border-tomato bg-white p-4 text-sm font-semibold text-tomato">{err}</p>}

      {section("restaurant", 1, t("rr.sec.restaurant"), t("rr.sec.restaurantHelp"), (
        <div className="grid gap-3 sm:grid-cols-2">
          {field(t("rr.f.restaurantName"), <input required className="input" value={f.restaurantName} onChange={(e) => set("restaurantName", e.target.value)} maxLength={L.nameMax} autoComplete="organization" />)}
          {field(t("rr.f.cuisine"), <input className="input" value={f.cuisine} onChange={(e) => set("cuisine", e.target.value)} maxLength={L.cuisineMax} />, t("rr.f.cuisineHint"))}
          <div className="sm:col-span-2">{field(t("rr.f.tagline"), <input className="input" value={f.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={L.taglineMax} />, t("rr.f.taglineHint"))}</div>
        </div>
      ))}

      {section("branch", 2, t("rr.sec.branch"), t("rr.sec.branchHelp"), (
        <div className="grid gap-3 sm:grid-cols-2">
          {field(t("rr.f.branch"), <input required className="input" value={f.branchName} onChange={(e) => set("branchName", e.target.value)} maxLength={L.branchMax} />, t("rr.f.branchHint"))}
          {field(t("rr.f.area"), <select className="input" value={f.neighbourhood} onChange={(e) => set("neighbourhood", e.target.value)}>{Object.keys(NEIGHBOURHOODS).map((h) => <option key={h} value={h}>{hoodLabel(t, h)}</option>)}</select>)}
          <div className="sm:col-span-2">{field(t("rr.f.address"), <input required className="input" value={f.address} onChange={(e) => set("address", e.target.value)} maxLength={L.addressMax} autoComplete="street-address" />)}</div>
          {field(t("rr.f.hours"), <input className="input" value={f.hours} onChange={(e) => set("hours", e.target.value)} maxLength={L.hoursMax} placeholder="10:00-23:00" />)}
        </div>
      ))}

      {section("contact", 3, t("rr.sec.contact"), t("rr.sec.contactHelp"), (
        <div className="grid gap-3 sm:grid-cols-2">
          {field(t("rr.f.contactName"), <input required className="input" value={f.contactName} onChange={(e) => set("contactName", e.target.value)} maxLength={L.contactMax} autoComplete="name" />)}
          {field(t("rr.f.phone"), <input required className="input" value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+91 98xxx xxxxx" />)}
          {field(t("rr.f.email"), <input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />)}
          {field(t("rr.f.bestTime"), <input className="input" value={f.bestTime} onChange={(e) => set("bestTime", e.target.value)} maxLength={L.bestTimeMax} />, t("rr.f.bestTimeHint"))}
        </div>
      ))}

      {section("licence", 4, t("rdoc.sec.licence"), t("rr.sec.licenceHelp"), (
        <div className="grid gap-3 sm:grid-cols-2">
          {field(t("onb.f.fssaiNumber"), <input required className="input" inputMode="numeric" value={f.fssaiNumber} onChange={(e) => set("fssaiNumber", e.target.value.replace(/\D/g, "").slice(0, 14))} />, t("reg.f.fssaiHint"))}
          {field(t("reg.f.fssaiExpiry"), <input className="input" type="date" value={f.fssaiExpiry} onChange={(e) => set("fssaiExpiry", e.target.value)} />)}
          {field(t("reg.f.gstin"), <input className="input uppercase" value={f.gstin} maxLength={15} onChange={(e) => set("gstin", e.target.value.toUpperCase())} />)}
          <div className="sm:col-span-2"><p className="label">{t("reg.f.licenceFile")}</p>
            <p className="text-xs text-muted">{t("reg.f.licenceFileHint")}</p>
            {f.documents.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{f.documents.map((u, i) => (<li key={u} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold"><a href={u} target="_blank" rel="noopener noreferrer" className="underline">{t("reg.file", { n: i + 1 })}</a><button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand" aria-label={t("rr.f.removeDoc", { n: i + 1 })} onClick={() => set("documents", f.documents.filter((x) => x !== u))}><X size={16} aria-hidden="true" /></button></li>))}</ul>}
            <label className={`btn-quiet mt-2 !min-h-[48px] w-fit cursor-pointer ${f.documents.length >= L.documentsMax ? "pointer-events-none opacity-50" : ""}`}><ImagePlus size={18} aria-hidden="true" />{uploading ? t("rr.uploading") : t("reg.addFile")}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" data-testid="licence-file" disabled={uploading || f.documents.length >= L.documentsMax} onChange={(e) => { addDocs(e.target.files); e.target.value = ""; }} /></label>
          </div>
          {upErr && <p role="alert" className="text-sm font-semibold text-tomato sm:col-span-2">{upErr}</p>}
        </div>
      ))}

      {section("photos", 5, t("rr.sec.photos"), t("rr.sec.photosHelp", { min: L.photosMin }), (
        <div className="flex flex-col gap-3">
          {f.photos.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {f.photos.map((p, i) => (
                <li key={p} className="relative overflow-hidden rounded-lg border border-line">
                  <img src={p} alt={t("rr.photoN", { n: i + 1 })} className="aspect-[4/3] w-full object-cover" />
                  <button type="button" className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full bg-white/90 shadow hover:bg-white" aria-label={t("rr.removePhoto", { n: i + 1 })} onClick={() => set("photos", f.photos.filter((x) => x !== p))}><Trash2 size={16} aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label className={`btn-quiet !min-h-[48px] cursor-pointer ${f.photos.length >= L.photosMax ? "pointer-events-none opacity-50" : ""}`}><ImagePlus size={18} aria-hidden="true" />{uploading ? t("rr.uploading") : t("rr.addPhotos")}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={uploading || f.photos.length >= L.photosMax} onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} /></label>
            <p className="text-sm font-semibold text-muted" role="status">{t("rr.photoCount", { n: f.photos.length, min: L.photosMin, max: L.photosMax })}</p>
          </div>
                  </div>
      ))}

      {section("menu", 6, t("rr.sec.menu"), t("rr.sec.menuHelp", { min: L.menuMin }), (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-3">
            {f.menu.map((m, i) => (
              <li key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_7rem_auto_auto]">
                <input className="input" aria-label={t("rr.f.itemName", { n: i + 1 })} placeholder={t("rr.f.itemName", { n: i + 1 })} value={m.name} maxLength={L.itemNameMax} onChange={(e) => set("menu", f.menu.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
                <input className="input" aria-label={t("rr.f.itemPrice", { n: i + 1 })} placeholder="₹" inputMode="numeric" value={m.price} onChange={(e) => set("menu", f.menu.map((x, k) => (k === i ? { ...x, price: e.target.value.replace(/\D/g, "").slice(0, 4) } : x)))} />
                <div role="group" aria-label={t("rr.f.itemDiet", { n: i + 1 })} className="flex gap-1">
                  <button type="button" aria-pressed={m.veg} className={chip(m.veg)} onClick={() => set("menu", f.menu.map((x, k) => (k === i ? { ...x, veg: true } : x)))}>{t("kitchen.veg")}</button>
                  <button type="button" aria-pressed={!m.veg} className={chip(!m.veg)} onClick={() => set("menu", f.menu.map((x, k) => (k === i ? { ...x, veg: false } : x)))}>{t("kitchen.nonveg")}</button>
                </div>
                <button type="button" className="btn-quiet !min-h-[44px] !py-2" aria-label={t("rr.f.removeItem", { n: i + 1 })} onClick={() => set("menu", f.menu.filter((_, k) => k !== i))} disabled={f.menu.length <= 1}><Trash2 size={16} aria-hidden="true" /></button>
                <input className="input sm:col-span-4" aria-label={t("rr.f.itemDesc", { n: i + 1 })} placeholder={t("rr.f.itemDescHint")} value={m.description} maxLength={L.itemDescMax} onChange={(e) => set("menu", f.menu.map((x, k) => (k === i ? { ...x, description: e.target.value } : x)))} />
              </li>
            ))}
          </ul>
          {f.menu.length < L.menuMax && <button type="button" className="btn-quiet !min-h-[48px] w-fit" onClick={() => set("menu", [...f.menu, blankItem()])}><Plus size={18} aria-hidden="true" />{t("rr.f.addItem")}</button>}
        </div>
      ))}

      {section("theme", 7, t("rr.sec.theme"), t("rr.sec.themeHelp"), (
        <div className="flex flex-col gap-5">
          <fieldset><legend className="label">{t("rr.f.styles")} <span className="font-normal">{t("rr.f.stylesHint", { max: L.styles })}</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">{REQUEST_STYLES.map((s) => <button type="button" key={s} aria-pressed={f.styles.includes(s)} className={chip(f.styles.includes(s))} onClick={() => toggle("styles", s)}>{t(`rr.style.${s}`)}</button>)}</div>
          </fieldset>
          <fieldset><legend className="label">{t("rr.f.colors")} <span className="font-normal">{t("rr.f.colorsHint", { max: L.colors })}</span></legend>
            <ul className="mt-2 flex flex-wrap items-center gap-3">
              {f.colors.map((c, i) => (
                <li key={i} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white p-1.5">
                  <input type="color" aria-label={t("rr.f.colorN", { n: i + 1 })} value={c} onChange={(e) => set("colors", f.colors.map((x, k) => (k === i ? e.target.value : x)))} className="h-11 w-11 cursor-pointer rounded border border-line bg-white p-0.5" />
                  <span className="text-xs font-bold">{c}</span>
                  <button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand" aria-label={t("rr.f.removeColor", { n: i + 1 })} onClick={() => set("colors", f.colors.filter((_, k) => k !== i))}><X size={16} aria-hidden="true" /></button>
                </li>
              ))}
              {f.colors.length < L.colors && <li><button type="button" className="btn-quiet !min-h-[44px] !py-2" onClick={() => set("colors", [...f.colors, "#7a1f1f"])}><Plus size={16} aria-hidden="true" />{t("rr.f.addColor")}</button></li>}
            </ul>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            {field(t("rr.f.fontFeel"), <select className="input" value={f.fontFeel} onChange={(e) => set("fontFeel", e.target.value)}><option value="">{t("rr.f.noPreference")}</option>{REQUEST_FONT_FEELS.map((x) => <option key={x} value={x}>{t(`rr.font.${x}`)}</option>)}</select>)}
            {field(t("rr.f.room"), <select className="input" value={f.room} onChange={(e) => set("room", e.target.value)}><option value="">{t("rr.f.noPreference")}</option>{REQUEST_ROOMS.map((x) => <option key={x} value={x}>{t(`rr.room.${x}`)}</option>)}</select>, t("rr.f.roomHint"))}
          </div>
          {field(t("rr.f.mood"), <textarea className="input min-h-[96px]" value={f.mood} onChange={(e) => set("mood", e.target.value)} maxLength={L.moodMax} />, t("rr.f.moodHint"))}
          <fieldset><legend className="label">{t("rr.f.links")} <span className="font-normal">{t("rr.f.linksHint", { max: L.links })}</span></legend>
            <div className="mt-2 flex flex-col gap-2">
              {f.links.map((l, i) => <input key={i} className="input" type="url" inputMode="url" aria-label={t("rr.f.linkN", { n: i + 1 })} placeholder="https://" value={l} maxLength={L.linkMax} onChange={(e) => set("links", f.links.map((x, k) => (k === i ? e.target.value : x)))} />)}
              {f.links.length < L.links && <button type="button" className="btn-quiet !min-h-[44px] w-fit !py-2" onClick={() => set("links", [...f.links, ""])}><Plus size={16} aria-hidden="true" />{t("rr.f.addLink")}</button>}
            </div>
          </fieldset>
          <div><p className="label">{t("rr.f.logo")} <span className="font-normal">{t("rr.f.logoHint")}</span></p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {f.logoUrl && <img src={f.logoUrl} alt={t("rr.f.logo")} className="h-16 w-auto rounded-lg border border-line bg-white object-contain p-1" />}
              <label className="btn-quiet !min-h-[44px] cursor-pointer !py-2"><ImagePlus size={16} aria-hidden="true" />{f.logoUrl ? t("rr.f.changeLogo") : t("rr.f.addLogo")}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { addLogo(e.target.files?.[0]); e.target.value = ""; }} /></label>
              {f.logoUrl && <button type="button" className="btn-quiet !min-h-[44px] !py-2" onClick={() => set("logoUrl", "")}>{t("rr.f.removeLogo")}</button>}
            </div>
          </div>
        </div>
      ))}

      {section("declare", 8, t("reg.sec.declare"), t("reg.sec.declareHelp"), (
        <label className="flex min-h-[44px] items-start gap-3 text-sm font-semibold"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-tomato" checked={f.declared} onChange={(e) => set("declared", e.target.checked)} />{t("reg.declareVendor")}</label>
      ))}

      {existing && <section className="card p-5"><label className="label">{t("rr.f.resubmitNote")}<textarea className="input min-h-[80px]" value={note} onChange={(e) => setNote(e.target.value)} maxLength={L.messageMax} /></label></section>}

      <div className="flex flex-col gap-3 rounded-xl bg-cream p-5">
        <p className="text-sm font-semibold text-burgundy">{existing ? t("rr.resubmitExplain") : t("rr.submitExplain")}</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary !min-h-[52px] !px-8 text-base" disabled={busy || uploading}>{busy ? t("rr.sending") : existing ? t("rr.resubmit") : t("rr.submit")}</button>
          <button type="button" className="btn-quiet !min-h-[52px]" onClick={() => router.back()}>{t("kitchen.out.cancel")}</button>
        </div>
      </div>
    </form>
  );
}
