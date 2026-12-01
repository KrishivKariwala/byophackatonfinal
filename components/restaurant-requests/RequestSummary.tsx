"use client";
/* eslint-disable @next/next/no-img-element -- the pictures are private uploads served by our own route */
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import type { RestaurantRequest } from "@/lib/types";

/** Everything the vendor put in a request, laid out for reading: the admin reviews with it and the vendor checks it. */
export function RequestSummary({ r }: { r: RestaurantRequest }) {
  const { t } = useT();
  const row = (k: string, v?: string) => v ? <div key={k}><dt className="text-xs text-muted">{t(k)}</dt><dd className="font-semibold">{v}</dd></div> : null;
  return (
    <div className="flex flex-col gap-4">
      <section className="card p-5" aria-labelledby="rs-rest">
        <h2 id="rs-rest" className="editorial text-2xl">{t("rr.sum.restaurant")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {row("rr.f.restaurantName", r.restaurantName)}{row("rr.f.tagline", r.tagline)}{row("rr.f.cuisine", r.cuisine)}
        </dl>
      </section>
      <section className="card p-5" aria-labelledby="rs-branch">
        <h2 id="rs-branch" className="editorial text-2xl">{t("rr.sec.branch")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {row("rr.f.branch", r.branch.name)}{row("rr.f.address", r.branch.address)}{row("rr.f.area", hoodLabel(t, r.branch.neighbourhood))}{row("rr.f.hours", r.branch.hours)}
        </dl>
      </section>
      <section className="card p-5" aria-labelledby="rs-contact">
        <h2 id="rs-contact" className="editorial text-2xl">{t("rr.sec.contact")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {row("rr.f.contactName", r.contact.name)}{row("rr.f.phone", r.contact.phone)}{row("rr.f.email", r.contact.email)}{row("rr.f.bestTime", r.contact.bestTime)}
        </dl>
      </section>
      <section className="card p-5" aria-labelledby="rs-licence">
        <h2 id="rs-licence" className="editorial text-2xl">{t("rdoc.sec.licence")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {row("onb.f.fssaiNumber", r.licence?.fssaiNumber)}{row("reg.f.fssaiExpiry", r.licence?.fssaiExpiry)}{row("reg.f.gstin", r.licence?.gstin)}
        </dl>
        {(r.documents?.length ?? 0) > 0 && <ul className="mt-3 flex flex-wrap gap-2">{r.documents.map((d, i) => <li key={d}><a href={d} target="_blank" rel="noopener noreferrer" className="btn-quiet !min-h-[44px] !py-2">{t("reg.file", { n: i + 1 })}</a></li>)}</ul>}
      </section>
      <section className="card p-5" aria-labelledby="rs-theme">
        <h2 id="rs-theme" className="editorial text-2xl">{t("rr.sec.theme")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {r.theme.styles.length > 0 && row("rr.f.styles", r.theme.styles.map((s) => t(`rr.style.${s}`)).join(" · "))}
          {row("rr.f.fontFeel", r.theme.fontFeel ? t(`rr.font.${r.theme.fontFeel}`) : undefined)}
          {row("rr.f.room", r.theme.room ? t(`rr.room.${r.theme.room}`) : undefined)}
          {row("rr.f.mood", r.theme.mood)}
        </dl>
        {r.theme.colors.length > 0 && (
          <div className="mt-3"><p className="text-xs text-muted">{t("rr.f.colors")}</p>
            <ul className="mt-1 flex flex-wrap gap-2">{r.theme.colors.map((c) => <li key={c} className="inline-flex items-center gap-2 rounded-lg border border-line px-2 py-1 text-xs font-semibold"><span className="h-5 w-5 rounded border border-line" style={{ background: c }} aria-hidden="true" />{c}</li>)}</ul></div>
        )}
        {r.theme.links.length > 0 && (
          <div className="mt-3"><p className="text-xs text-muted">{t("rr.f.links")}</p>
            <ul className="mt-1 flex flex-col gap-1 text-sm">{r.theme.links.map((l) => <li key={l}><a href={l} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-semibold text-tomato underline">{l}</a></li>)}</ul></div>
        )}
        {r.theme.logoUrl && (<div className="mt-3"><p className="text-xs text-muted">{t("rr.f.logo")}</p><img src={r.theme.logoUrl} alt={t("rr.f.logo")} className="mt-1 h-20 w-auto rounded-lg border border-line bg-white object-contain p-1" /></div>)}
      </section>
      <section className="card p-5" aria-labelledby="rs-photos">
        <h2 id="rs-photos" className="editorial text-2xl">{t("rr.sec.photos")} <span className="text-base font-semibold text-muted">({r.photos.length})</span></h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {r.photos.map((p, i) => (<li key={p}><a href={p} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-line"><img src={p} alt={t("rr.photoN", { n: i + 1 })} loading="lazy" className="aspect-[4/3] w-full object-cover" /></a></li>))}
        </ul>
      </section>
      <section className="card p-5" aria-labelledby="rs-menu">
        <h2 id="rs-menu" className="editorial text-2xl">{t("rr.sec.menu")} <span className="text-base font-semibold text-muted">({r.menu.length})</span></h2>
        <ul className="mt-3 divide-y divide-line">
          {r.menu.map((m, i) => (
            <li key={i} className="flex flex-wrap items-start justify-between gap-2 py-2 text-sm">
              <div className="min-w-0 flex-1"><p className="font-bold"><span className={`mr-2 inline-block h-3 w-3 rounded-sm border-2 align-middle ${m.veg ? "border-veg" : "border-tomato"}`} aria-hidden="true" /><span className="sr-only">{m.veg ? t("kitchen.veg") : t("kitchen.nonveg")}: </span>{m.name}</p>{m.description && <p className="text-xs text-muted">{m.description}</p>}</div>
              <b className="shrink-0">₹{m.price}</b>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
