"use client";
import Link from "next/link";
import { DoorOpen, Footprints } from "lucide-react";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import type { FeaturedRestaurant } from "@/lib/consumer/showcase";

/**
 * The top of Explore on the test version: the five restaurants, the three with their own 3D kitchen first (their own shopfront picture, a "Walk in" button), then the
 * two ordinary ones. They are all here whether or not a dish is listed today; one with nothing listed says so plainly ("Nothing listed right now") and its kitchen can still be walked.
 */
export function FeaturedStrip({ items }: { items: FeaturedRestaurant[] }) {
  const { t } = useT();
  if (items.length === 0) return null;
  const status = (r: FeaturedRestaurant) => (r.live > 0
    ? <span className="font-bold text-burgundy">{t(r.live === 1 ? "cx.nDishes1" : "cx.nDishes", { n: r.live })} · {t("cx.upTo", { pct: r.bestDiscount })}</span>
    : <span className="font-semibold text-muted">{t("cx.w.nothing")}</span>);
  const themed = items.filter((r) => r.themed), plain = items.filter((r) => !r.themed);
  return (
    <section aria-labelledby="cx-feat-h" data-testid="featured" className="flex flex-col gap-3">
      <div><h2 id="cx-feat-h" className="text-lg font-extrabold text-ink">{t("cx.feat.title")}</h2><p className="text-sm text-muted">{t("cx.feat.sub")}</p></div>
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {themed.map((r) => (
          <li key={r.key} className="flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm sm:w-auto">
            <Link href={`/c/restaurant/${r.outletId}`} className="group relative block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.card ?? r.facade} alt="" loading="lazy" decoding="async" className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-40" style={{ objectPosition: r.focus, background: "#12100d" }} /> {/* (the doorway is a hole in the picture: dark, as the room behind it) */}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3 text-white">
                <b className="block text-lg font-extrabold leading-tight" style={{ textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{r.name}</b>
                <span className="block text-xs font-semibold text-white/85">{r.tagline ? `${r.tagline} · ` : ""}{hoodLabel(t, r.area)}</span>
              </span>
            </Link>
            <div className="flex items-center justify-between gap-2 p-3 text-xs">
              {status(r)}
              <Link href={`/c/restaurant/${r.outletId}/walk`} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold" style={{ background: r.brand, color: r.ink }}><Footprints size={16} aria-hidden="true" />{t("cx.w.walkIn")}</Link>
            </div>
          </li>
        ))}
      </ul>
      {plain.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plain.map((r) => (
            <li key={r.key}>
              <Link href={`/c/restaurant/${r.outletId}`} className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm hover:shadow-md">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xl font-extrabold" style={{ background: r.brand, color: r.ink }}>{r.name.charAt(0)}</span>
                <span className="min-w-0 flex-1"><b className="block truncate text-base text-ink">{r.name}</b><span className="block truncate text-xs text-muted">{hoodLabel(t, r.area)}</span><span className="block truncate text-xs">{status(r)}</span></span>
                <DoorOpen size={18} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
