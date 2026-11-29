"use client";
import Link from "next/link";
import { useState } from "react";
import { Images, Minus, Plus, X } from "lucide-react";
import type { KitchenDish } from "@/lib/kitchen-themes";
import type { ExploreItem } from "@/lib/consumer/explore";
import { useT } from "@/components/I18n";
import { tOr } from "@/components/i18n-helpers";
import { ReserveBox } from "@/app/c/listing/[id]/ReserveBox";
import type { ReserveCommon } from "../DishDetail";

/**
 * THE CUSTOMER'S VERSION of the card that rises when the owner stops at a dish (components/kitchen/DishSheet.tsx): the same cream card with its brass edge, the same
 * name, picture button, allergens and big "how many" row, but the question is the customer's: how many do you want to RESERVE, at today's price. Choosing is real: the
 * payment choice and the Reserve button under it are the same reserve box as everywhere else on the customer side.
 *
 * A dish the restaurant has not listed today shows the same card in grey: the menu price, the quantity row switched off, and "Not available right now" where the Reserve
 * button would be, so the whole kitchen can be walked and every dish looked at, with nothing to order yet.
 */
export function WalkDishSheet({ dish, name, about, item, reserve, restaurant, onClose, onPhotos }: {
  dish: KitchenDish; name: string; about: string; item: ExploreItem | null; reserve: ReserveCommon; restaurant: string; onClose: () => void; onPhotos: () => void;
}) {
  const { t, fmt } = useT();
  const [qty, setQty] = useState(1);
  const off = !item;
  const max = item ? Math.max(1, Math.min(reserve.unitCap, item.qtyAvailable)) : 3;
  const q = Math.min(qty, max);
  const allergens = item ? item.allergens : dish.allergens;
  const picks = [1, 2, 3].filter((n) => n <= max);
  const idle = off || !!reserve.suspended;
  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2 z-30 flex justify-center sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-1/2 sm:-translate-y-1/2">
      <section data-k-ui role="dialog" aria-label={name} data-unavailable={off ? "true" : undefined}
        className="k-rise pointer-events-auto max-h-[min(88svh,760px)] w-full max-w-[440px] overflow-y-auto overscroll-contain rounded-[26px] border-[3px] p-3.5 shadow-[0_24px_60px_rgba(0,0,0,.55)] sm:w-[400px] sm:p-5"
        style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", ...(off ? { filter: "grayscale(1)", opacity: 0.93 } : {}) }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[.14em]">
              <span className="inline-flex items-center gap-1.5" style={{ color: dish.veg ? "var(--k-veg)" : "var(--k-nonveg)" }}>
                <span aria-hidden="true" className="grid h-3.5 w-3.5 place-items-center rounded-[3px] border-2" style={{ borderColor: "currentColor" }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: "currentColor" }} /></span>
                {dish.veg ? t("kitchen.veg") : t("kitchen.nonveg")}
              </span>
              {dish.mustTry && <span className="rounded-full px-2 py-0.5 text-white" style={{ background: "var(--k-accent)" }}>{t("kitchen.mustTry")}</span>}
              {off && <span className="rounded-full bg-black/70 px-2 py-0.5 text-white">{t("cx.w.unavail")}</span>}
            </p>
            <h2 className="k-display mt-1 text-[1.65rem] leading-[1.1] sm:text-[1.9rem]" style={{ color: "var(--k-brand)" }}>{name}</h2>
          </div>
          <button type="button" aria-label={t("kitchen.close")} onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/5 hover:bg-black/10"><X size={20} aria-hidden="true" /></button>
        </div>
        <p className="mt-1.5 text-[15px] leading-snug k-m80">{about}</p>

        {/* the price: today's rescue price, or (when nothing is listed) the menu price, switched off */}
        {item ? (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm font-bold" style={{ color: "var(--k-brand)" }}>
            <span className="k-display text-2xl">{fmt.inr(item.rescuePrice)}</span>
            <s className="font-semibold k-m80">{fmt.inr(item.originalPrice)}</s>
            <span style={{ color: "var(--k-alert)" }}>{t("bits.off", { pct: item.x.discountPct })}</span>
            <span className="basis-full text-xs font-semibold k-m70">{fmt.window(item.windowStart, item.windowEnd)} · {t("cx.left", { n: item.qtyAvailable })}</span>
          </p>
        ) : (
          <p className="mt-2 text-sm font-bold k-m70">{t("cx.w.menuPrice", { price: dish.full })}{dish.half ? ` · ${t("kitchen.price.half", { price: dish.half })}` : ""}</p>
        )}

        <button type="button" onClick={onPhotos} className="mt-2 flex w-full items-center gap-3 rounded-2xl border-2 px-2.5 py-1.5 text-left transition hover:-translate-y-0.5" style={{ borderColor: "var(--k-brand)" }}>
          <span className="flex -space-x-3" aria-hidden="true">
            {dish.photos.slice(0, 3).map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.src} src={p.src} alt="" className="h-9 w-9 rounded-full border-2 border-[color:var(--k-cream)] object-cover shadow" style={{ zIndex: 3 - i }} loading="lazy" />
            ))}
          </span>
          <span className="flex-1 text-sm font-extrabold" style={{ color: "var(--k-brand)" }}>{t("kitchen.photos", { n: dish.photos.length })}</span>
          <Images size={20} aria-hidden="true" style={{ color: "var(--k-brand)" }} />
        </button>

        <div className="mt-2 rounded-2xl border-2 px-3 py-2" style={{ borderColor: "rgba(0,0,0,.12)" }}>
          <p className="text-[11px] font-bold uppercase tracking-[.1em] k-m55">{t("cx.w.contains")}</p>
          <p className="mt-0.5 text-[13px] font-bold" style={{ color: "var(--k-alert)" }}>{allergens.length ? allergens.map((a) => tOr(t, `allergen.${a}`, a)).join(" · ") : t("listing.noneDeclared")}</p>
        </div>

        {/* how many: the owner is asked how many to list (4, 8, 12); the customer is asked how many to reserve */}
        <div className="mt-3" aria-disabled={idle || undefined}>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[.12em] k-m60">{t("cx.w.howMany")}</p>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" disabled={idle || q <= 1} aria-label={t("kitchen.qty.less")} onClick={() => setQty(Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center rounded-full border-2 disabled:opacity-40" style={{ borderColor: "var(--k-brand)", color: "var(--k-brand)" }}><Minus size={20} aria-hidden="true" /></button>
              <output aria-live="polite" aria-label={t("cx.w.howMany")} className="k-display grid h-12 w-16 place-items-center rounded-xl border-2 bg-white text-2xl tabular-nums" style={{ borderColor: "rgba(0,0,0,.15)" }}>{idle ? "–" : q}</output>
              <button type="button" disabled={idle || q >= max} aria-label={t("kitchen.qty.more")} onClick={() => setQty(Math.min(max, q + 1))} className="grid h-12 w-12 place-items-center rounded-full text-white disabled:opacity-40" style={{ background: "var(--k-brand)" }}><Plus size={20} aria-hidden="true" /></button>
            </div>
            <div className="flex gap-1.5">{picks.map((n) => <button key={n} type="button" disabled={idle} onClick={() => setQty(n)} className="h-11 min-w-[44px] rounded-full border-2 px-2 text-sm font-extrabold disabled:opacity-40" style={q === n && !idle ? { background: "var(--k-brand)", borderColor: "var(--k-brand)", color: "#fff" } : { borderColor: "rgba(0,0,0,.18)" }}>{n}</button>)}</div>
          </div>
        </div>

        <div className="mt-3">
          {off ? (
            <>
              <button type="button" disabled aria-disabled="true" className="min-h-[50px] w-full rounded-2xl bg-black/25 text-base font-extrabold text-black/55">{t("cx.w.unavail")}</button>
              <p className="mt-2 text-center text-sm font-semibold k-m75">{t("cx.w.nothing")}. {t("cx.w.notTodayBody", { name: restaurant })}</p>
            </>
          ) : reserve.suspended ? (
            <p role="alert" className="rounded-xl bg-white/70 p-3 text-sm font-semibold" style={{ color: "var(--k-alert)" }}>{t("listing.suspended", { date: reserve.suspended })}</p>
          ) : (
            <ReserveBox listingId={item.id} unitPrice={item.rescuePrice} maxQty={max} payAtPickup={reserve.payAtPickup} payAtPickupNote={reserve.payAtPickupNote} activeCount={reserve.activeCount} policy={reserve.policy}
              creditBalance={reserve.creditBalance} creditMaxPct={reserve.creditMaxPct} maxActive={reserve.maxActive} holdMinutes={reserve.holdMinutes} qtyControl={{ qty: q, set: setQty }} />
          )}
          {item && <p className="mt-2 text-[11px] k-m60">{reserve.limits}</p>}
          {item && <Link href={`/c/listing/${item.id}`} className="mt-1 inline-flex min-h-[44px] items-center text-sm font-bold underline" style={{ color: "var(--k-brand)" }}>{t("cx.r.details")}</Link>}
        </div>
      </section>
    </div>
  );
}
