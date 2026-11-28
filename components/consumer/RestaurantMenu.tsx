"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, TrendingDown } from "lucide-react";
import { useT } from "@/components/I18n";
import { tOr } from "@/components/i18n-helpers";
import type { ExploreItem } from "@/lib/consumer/explore";
import type { MenuSection, SoldOut } from "@/lib/consumer/restaurant";
import { ReserveBox } from "@/app/c/listing/[id]/ReserveBox";
import { DietMark, DishPicture, TilePhoto, timing } from "./bits";
import { Sheet } from "./Sheet";

/** what every reserve box on this page shares (the customer's limits and the outlet's payment options); the dish gives its own price and stock */
export interface ReserveCommon {
  payAtPickup: boolean; payAtPickupNote: string; activeCount: number; policy: string; creditBalance: number; creditMaxPct: number; maxActive: number; holdMinutes: number;
  unitCap: number; suspended: string | null; limits: string;
}
/** the restaurant's own colours for this page (null: the website's look) */
export interface MenuTheme { brand: string; brandInk: string; cream: string; ink: string; brass: string }

/**
 * The menu: a sticky bar of sections, then a row per dish. Tapping a dish opens a sheet with everything about it and the same reserve box as the dish page
 * (quantity, pay now or at pickup, credit), so a customer can reserve without leaving the restaurant.
 */
export function RestaurantMenu({ sections, soldOut, theme, reserve, restaurant }: { sections: MenuSection[]; soldOut: SoldOut[]; theme: MenuTheme | null; reserve: ReserveCommon; restaurant: string }) {
  const { t, fmt } = useT();
  const [openId, setOpenId] = useState<string | null>(null);
  // the dish in the sheet is looked up in the latest results each time: after a failed reserve the page refreshes, and a dish that sold out closes the sheet instead of showing old stock
  const sel = useMemo<ExploreItem | null>(() => (openId ? sections.flatMap((s) => s.items).find((i) => i.id === openId) ?? null : null), [openId, sections]);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const label = (s: MenuSection) => (s.kind.startsWith("cat:") ? t(`category.${s.kind.slice(4)}`) : t(`cx.dish.${s.kind}`));

  // the section bar follows the reader
  useEffect(() => {
    if (sections.length < 2 || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => { const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id.replace(/^sec-/, "")); }, { rootMargin: "-120px 0px -65% 0px" });
    for (const s of sections) { const el = refs.current[s.id]; if (el) io.observe(el); }
    return () => io.disconnect();
  }, [sections]);
  const jump = (id: string) => {
    const el = refs.current[id]; if (!el) return;
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setActive(id);
  };

  const rowStyle = theme ? { borderColor: theme.brass, background: `color-mix(in srgb, ${theme.cream} 60%, white)`, color: theme.ink } : undefined;
  const pill = theme ? { background: theme.brand, color: theme.brandInk } : undefined;

  return (
    <div className="flex flex-col gap-4">
      {sections.length > 1 && (
        <nav aria-label={t("cx.r.sections")} className="sticky top-16 z-20 -mx-4 bg-canvas/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6" style={theme ? { background: `color-mix(in srgb, ${theme.cream} 92%, white)` } : undefined}>
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <button type="button" onClick={() => jump(s.id)} aria-current={active === s.id ? "true" : undefined}
                  className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${active === s.id ? (theme ? "" : "border-tomato bg-tomato text-white") : "border-line bg-white text-ink hover:border-tomato"}`}
                  style={active === s.id && theme ? { background: theme.brand, color: theme.brandInk, borderColor: theme.brand } : undefined}>
                  {label(s)} <span className="ml-1.5 text-xs font-semibold opacity-75">{fmt.number(s.items.length)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {sections.map((s) => (
        <section key={s.id} id={`sec-${s.id}`} ref={(el) => { refs.current[s.id] = el; }} aria-labelledby={`h-${s.id}`} className="scroll-mt-32">
          <h2 id={`h-${s.id}`} className="mb-2 text-lg font-extrabold">{label(s)}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {s.items.map((it) => {
              const tm = timing(it, t, fmt);
              return (
                <li key={it.id} className="flex">
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpenId(it.id)}
                    className="group flex min-h-[112px] w-full gap-3 rounded-2xl border border-line bg-white p-3 text-left transition-shadow hover:shadow-md" style={rowStyle}>
                    <DishPicture item={it} compact className="h-24 w-24 shrink-0 rounded-xl" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="sr-only">{t("cx.r.openHint")}</span>
                      <span className="flex items-start gap-1.5"><DietMark diet={it.diet} className="mt-0.5" /><span className="line-clamp-2 text-sm font-bold leading-snug">{it.title}</span></span>
                      <span className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="price-tag text-base">{fmt.inr(it.rescuePrice)}</span>
                        <s className="text-xs tabular-nums opacity-70">{fmt.inr(it.originalPrice)}</s>
                        <span className="text-xs font-bold text-tomato">{t("bits.off", { pct: it.x.discountPct })}</span>
                      </span>
                      {it.x.nextDrop && <span className="flex items-center gap-1 text-[11px] font-semibold text-burgundy"><TrendingDown size={12} aria-hidden="true" />{t("cx.dropsTo", { price: fmt.inr(it.x.nextDrop.price), when: fmt.time(it.x.nextDrop.atMs) })}</span>}
                      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1">
                        <span className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold">
                          <span className={`inline-flex items-center gap-1 ${tm.urgent ? "text-tomato" : "opacity-75"}`}><Clock size={12} aria-hidden="true" />{tm.text}</span>
                          <span className={it.qtyAvailable <= 2 ? "text-tomato" : "opacity-75"}>{t("cx.left", { n: it.qtyAvailable })}</span>
                        </span>
                        <span aria-hidden="true" className="inline-grid min-h-[36px] place-items-center rounded-full bg-tomato px-4 text-sm font-extrabold text-white" style={pill}>{t("cx.r.reserve")}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {soldOut.length > 0 && (
        <section aria-labelledby="h-soldout">
          <h2 id="h-soldout" className="mb-1 text-lg font-extrabold">{t("cx.r.soldOut")}</h2>
          <p className="mb-2 text-xs opacity-75">{t("cx.r.soldOutNote")}</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {soldOut.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-line bg-sand/60 p-2.5">
                <TilePhoto title={s.title} restaurant={restaurant} tile="#6B4A4A" ink="#ffffff" src={s.imageUrl} compact className="h-14 w-14 shrink-0 rounded-lg" />
                <span className="flex min-w-0 flex-1 items-center gap-1.5"><DietMark diet={s.diet} /><span className="truncate text-sm font-bold">{s.title}</span></span>
                <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-muted">{t("cx.r.soldOutChip")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sheet open={!!sel} onClose={() => setOpenId(null)} title={sel?.title ?? ""} labelledBy="cx-dish-h">
        {sel && (
          <div className="flex flex-col gap-4">
            <DishPicture item={sel} className={`${sel.imageUrl ? "aspect-[3/2]" : "aspect-[5/2]"} w-full rounded-2xl`} />
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <DietMark diet={sel.diet} /><span className="chip bg-cream text-burgundy">{t(`category.${sel.category}`)}</span>
              {sel.surpriseBag && <span className="chip bg-peach text-burgundy">{t("cx.surpriseWorth", { worth: fmt.inr(sel.surpriseWorth ?? sel.originalPrice) })}</span>}
            </div>
            <p className="text-sm text-muted">{sel.description}</p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.pickupWindow")}</dt><dd className="font-bold">{fmt.window(sel.windowStart, sel.windowEnd)}</dd></div>
              <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.available")}</dt><dd className="font-bold">{sel.qtyAvailable}</dd></div>
              <div className="col-span-2 rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.allergens")}</dt><dd className="font-bold">{sel.allergens.length ? sel.allergens.map((a) => tOr(t, `allergen.${a}`, a)).join(", ") : t("listing.noneDeclared")}</dd></div>
              {sel.safeUntil && <div className="col-span-2 rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.eatBy")}</dt><dd className="font-bold">{fmt.dateTime(sel.safeUntil)}</dd></div>}
            </dl>
            {reserve.suspended ? <p role="alert" className="rounded-xl bg-sand p-3 text-sm font-semibold text-tomato">{t("listing.suspended", { date: reserve.suspended })}</p> : (
              <ReserveBox listingId={sel.id} unitPrice={sel.rescuePrice} maxQty={Math.min(reserve.unitCap, sel.qtyAvailable)} payAtPickup={reserve.payAtPickup} payAtPickupNote={reserve.payAtPickupNote}
                activeCount={reserve.activeCount} policy={reserve.policy} creditBalance={reserve.creditBalance} creditMaxPct={reserve.creditMaxPct} maxActive={reserve.maxActive} holdMinutes={reserve.holdMinutes} />
            )}
            <p className="text-[11px] text-muted">{reserve.limits}</p>
            <Link href={`/c/listing/${sel.id}`} className="inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.r.details")}</Link>
          </div>
        )}
      </Sheet>
    </div>
  );
}
