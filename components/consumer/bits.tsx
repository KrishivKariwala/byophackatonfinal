"use client";
import Link from "next/link";
import { Clock, MapPin, ShoppingBag, Star, TrendingDown, UtensilsCrossed } from "lucide-react";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import type { ExploreItem, RestaurantGroup } from "@/lib/consumer/explore";

/** a restaurant's mark: its logo when it has one (the two ordinary showcase restaurants), else its first letter on its own colour */
export function RestaurantMark({ name, tile, ink, logo, className = "" }: { name: string; tile: string; ink: string; logo?: string; className?: string }) {
  if (logo) {
    return (
      <span aria-hidden="true" className={`block shrink-0 overflow-hidden border border-line bg-[#f2f1ea] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </span>
    );
  }
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center font-extrabold ${className}`} style={{ background: tile, color: ink }}>{name.charAt(0).toUpperCase()}</span>;
}

/** the Indian veg / non-veg mark: a square outline with a dot; the word is there for screen readers */
export function DietMark({ diet, className = "" }: { diet: string; className?: string }) {
  const { t } = useT();
  const veg = diet === "Vegetarian";
  return (
    <span className={`inline-grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-2 ${veg ? "border-veg" : "border-nonveg"} ${className}`} role="img" aria-label={t(veg ? "diet.Vegetarian" : "diet.Non-vegetarian")}>
      <span className={`h-1.5 w-1.5 rounded-full ${veg ? "bg-veg" : "bg-nonveg"}`} aria-hidden="true" />
    </span>
  );
}

/**
 * A dish's picture, or (when the restaurant gave none yet) a tile in the restaurant's own colour with the dish name: never a striped placeholder.
 * `compact` is the small square used in menu rows: just the name, no label.
 */
export function TilePhoto({ title, restaurant, tile, ink, surprise, worth, src, compact = false, className = "" }: { title: string; restaurant: string; tile: string; ink: string; surprise?: boolean; worth?: number; src?: string; compact?: boolean; className?: string }) {
  const { t, fmt } = useT();
  if (src) {
    const own = src.startsWith("/api/uploads/");
    return (
      <div className={`relative overflow-hidden bg-sand ${className}`} role="img" aria-label={t(own ? "bits.photoVendorAlt" : "bits.photoDemoAlt", { title })}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        {!own && !compact && <span className="absolute bottom-1.5 left-1.5 rounded bg-cream/95 px-1.5 py-0.5 text-[11px] font-semibold text-burgundy">{t("bits.photoDemo")}</span>}
      </div>
    );
  }
  const plain = restaurant.replace(/\s*\(Demo\)\s*$/, "");
  // the small square beside a dish's own name just wears the restaurant's colour with a plate mark (the name is already next to it)
  if (compact) {
    return (
      <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: tile, color: ink }} role="img" aria-label={t("cx.noPhotoAlt", { title, restaurant: plain })}>
        <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full opacity-[0.12]" style={{ background: ink }} />
        {surprise ? <ShoppingBag size={26} aria-hidden="true" className="relative opacity-90" /> : <UtensilsCrossed size={26} aria-hidden="true" className="relative opacity-90" />}
      </div>
    );
  }
  return (
    <div className={`relative flex flex-col justify-between overflow-hidden p-3 ${className}`} style={{ background: tile, color: ink }} role="img" aria-label={t("cx.noPhotoAlt", { title, restaurant: plain })}>
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.12]" style={{ background: ink }} />
      <span className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide opacity-90">
        {surprise ? <><ShoppingBag size={14} aria-hidden="true" />{t("cx.surpriseWorth", { worth: fmt.inr(worth ?? 0) })}</> : <span className="line-clamp-1">{plain}</span>}
      </span>
      <span className="relative line-clamp-3 text-[17px] font-extrabold leading-tight">{title}</span>
    </div>
  );
}

export function DishPicture({ item, className = "", compact = false }: { item: ExploreItem; className?: string; compact?: boolean }) {
  return <TilePhoto title={item.title} restaurant={item.x.restaurantName} tile={item.x.tile} ink={item.x.tileInk} surprise={item.surpriseBag} worth={item.surpriseWorth ?? item.originalPrice} src={item.imageUrl} compact={compact} className={className} />;
}

/** "Closes in 38 min" / "Opens in 40 min" / the window, in the words of the moment */
export function timing(item: ExploreItem, t: (k: string, v?: Record<string, string | number>) => string, fmt: { window: (a: string, b: string) => string }) {
  const x = item.x;
  const urgent = x.isOpen && x.closesInMin <= 45;
  if (x.isOpen) {
    const text = x.closesInMin >= 90 ? t("cx.closesAt", { when: fmt.window(item.windowStart, item.windowEnd).split("–")[1] }) : t("cx.closesIn", { n: x.closesInMin });
    return { text, urgent };
  }
  return { text: x.opensInMin >= 90 ? t("cx.opensAt", { when: fmt.window(item.windowStart, item.windowEnd).split("–")[0] }) : t("cx.opensIn", { n: x.opensInMin }), urgent: false };
}

export function DishCard({ item, compact = false, showArea = false }: { item: ExploreItem; compact?: boolean; /** the card is inside a restaurant with more than one outlet: say which area this dish is in */ showArea?: boolean }) {
  const { t, fmt } = useT();
  const tm = timing(item, t, fmt);
  const low = item.qtyAvailable <= 2;
  const hasPhoto = !!item.imageUrl;
  return (
    <Link href={`/c/listing/${item.id}`} prefetch={false} className={`group relative flex min-h-[44px] flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-md focus-visible:shadow-md ${compact ? "w-[168px] shrink-0 snap-start md:w-full" : "w-full"}`}>
      <div className="relative">
        <DishPicture item={item} className="aspect-[4/3] w-full md:aspect-[3/2]" />
        {!hasPhoto && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-md bg-white shadow-sm"><DietMark diet={item.diet} /></span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {hasPhoto ? (
          <div className="flex items-start gap-1.5">
            <DietMark diet={item.diet} className="mt-0.5" />
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-ink">{item.title}</h3>
          </div>
        ) : <h3 className="sr-only">{item.title}</h3>}
        {compact && showArea && <p className="flex items-center gap-1 truncate text-[11px] font-semibold text-muted"><MapPin size={11} aria-hidden="true" className="shrink-0" />{hoodLabel(t, item.x.area)}</p>}
        {!compact && (
          <p className="truncate text-xs text-muted">
            {item.x.restaurantName.replace(/\s*\(Demo\)\s*$/, "")} · {hoodLabel(t, item.outlet.neighbourhood)}{item.distanceKm !== undefined ? ` · ${t("cx.km", { n: item.distanceKm.toFixed(1) })}` : ""}
          </p>
        )}
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="price-tag text-base">{fmt.inr(item.rescuePrice)}</span>
          <s className="text-xs tabular-nums text-muted">{fmt.inr(item.originalPrice)}</s>
          <span className="text-xs font-bold text-tomato">{t("bits.off", { pct: item.x.discountPct })}</span>
        </p>
        {item.x.nextDrop && (
          <p className="flex items-center gap-1 text-[11px] font-semibold text-burgundy"><TrendingDown size={12} aria-hidden="true" />{t("cx.dropsTo", { price: fmt.inr(item.x.nextDrop.price), when: fmt.time(item.x.nextDrop.atMs) })}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[11px] font-semibold">
          <span className={`inline-flex items-center gap-1 ${tm.urgent ? "text-tomato" : "text-muted"}`}><Clock size={12} aria-hidden="true" />{tm.text}</span>
          <span className={low ? "text-tomato" : "text-muted"}>{t("cx.left", { n: item.qtyAvailable })}</span>
          {!compact && item.x.rating !== null && <span className="inline-flex items-center gap-0.5 text-muted"><Star size={11} aria-hidden="true" className="fill-current" /><span className="sr-only">{t("cx.ratingWord")} </span>{item.x.rating.toFixed(1)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function RestaurantCard({ g }: { g: RestaurantGroup }) {
  const { t } = useT();
  const plain = g.name.replace(/\s*\(Demo\)\s*$/, "");
  return (
    <section aria-label={plain} className="rounded-3xl border border-line bg-white p-3.5 sm:p-4">
      <div className="flex items-center gap-3">
        <Link href={`/c/restaurant/${g.outletId}`} className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 rounded-2xl">
          <RestaurantMark name={plain} tile={g.tile} ink={g.tileInk} logo={g.logo} className="h-12 w-12 rounded-2xl text-lg" />
          <span className="min-w-0 flex-1">
            <h2 className="truncate text-base font-extrabold text-ink">{plain}</h2>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden="true" />{hoodLabel(t, g.area)}{g.distanceKm !== undefined ? ` · ${t("cx.km", { n: g.distanceKm.toFixed(1) })}` : ""}</span>
              {g.areas.length > 1 && <span className="font-semibold text-burgundy">{t("cx.alsoIn", { areas: g.areas.slice(1).map((a) => hoodLabel(t, a)).join(", ") })}</span>}
              {g.rating !== null && <span className="inline-flex items-center gap-0.5"><Star size={11} aria-hidden="true" className="fill-current" /><span className="sr-only">{t("cx.ratingWord")} </span>{g.rating.toFixed(1)} ({g.ratingCount})</span>}
            </span>
          </span>
        </Link>
        <Link href={`/c/restaurant/${g.outletId}`} aria-hidden="true" tabIndex={-1} className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl px-3 text-xs font-bold text-tomato underline-offset-2 hover:underline">{t("cx.seeAll", { n: g.itemCount })}</Link>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-burgundy">
        <span>{t("cx.upTo", { pct: g.bestDiscount })}</span>
        {g.firstCloseMin !== null && g.firstCloseMin <= 45 && <span className="text-tomato">{t("cx.closesIn", { n: g.firstCloseMin })}</span>}
      </p>
      <ul className="-mx-3.5 mt-3 flex snap-x gap-3 overflow-x-auto px-3.5 pb-1 sm:-mx-4 sm:px-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4" aria-label={t("cx.dishesOf", { name: plain })}>
        {g.items.map((it, i) => <li key={it.id} className={`flex shrink-0 md:shrink ${i >= 4 ? "md:hidden" : i === 3 ? "md:hidden lg:flex" : ""}`}><DishCard item={it} compact showArea={g.areas.length > 1} /></li>)}
      </ul>
    </section>
  );
}

export function SkeletonCards({ n = 6, tall = false }: { n?: number; tall?: boolean }) {
  const { t } = useT();
  return (
    <div role="status" aria-label={t("cx.loading")} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white" aria-hidden="true">
          <div className={`animate-pulse bg-sand ${tall ? "aspect-[3/2]" : "aspect-[4/3]"}`} />
          <div className="space-y-2 p-3"><div className="h-3 w-4/5 animate-pulse rounded bg-sand" /><div className="h-3 w-1/2 animate-pulse rounded bg-sand" /><div className="h-4 w-2/5 animate-pulse rounded bg-sand" /></div>
        </div>
      ))}
    </div>
  );
}
