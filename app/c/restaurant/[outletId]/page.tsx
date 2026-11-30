import "@fontsource/abril-fatface/400.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/600.css";
import "@fontsource/josefin-sans/700.css";
import "@fontsource/anton/400.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/playfair-display/800-italic.css";
import "@fontsource/karla/400.css";
import "@fontsource/karla/600.css";
import "@fontsource/karla/700.css";
import "@/components/kitchen/kitchen.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, MapPin } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { readDb, now } from "@/lib/store";
import { isFollowing } from "@/lib/p1";
import { FollowButton, Rating } from "@/components/p1";
import { hoodLabel } from "@/components/i18n-helpers";
import { canNavigate, directionsUrl } from "@/lib/geo";
import { getT } from "@/lib/i18n/server";
import { themeVars } from "@/lib/kitchen-themes";
import { restaurantView } from "@/lib/consumer/restaurant";
import { reserveFor } from "@/lib/consumer/reserve";
import { RestaurantMenu, type MenuTheme } from "@/components/consumer/RestaurantMenu";
import { ExploreBackLink } from "@/components/consumer/ExploreBackLink";
import { WalkInButton } from "@/components/consumer/WalkInButton";
import { UnlistedMenu } from "@/components/consumer/UnlistedMenu";
import { RestaurantMark } from "@/components/consumer/bits";
import { walkView } from "@/lib/consumer/walk";
import { artOf } from "@/components/consumer/street/scene/art";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ outletId: string }> }) {
  const { outletId } = await params;
  const v = restaurantView(await readDb(), outletId);
  return { title: v ? v.plain : "SAVE A PLATE" };
}

/**
 * A restaurant, for a customer: its live dishes in sections, and a reserve box that works without leaving the page. A restaurant with its own look wears it
 * (colours and lettering); any other restaurant gets the website's look with a well-organised menu. Restaurants with a walk-in will offer it here later.
 */
export default async function RestaurantPage({ params }: { params: Promise<{ outletId: string }> }) {
  const me = await requirePage("customer");
  const { outletId } = await params;
  const db = await readDb();
  const n = now(db);
  const v = restaurantView(db, outletId, n);
  if (!v) notFound();
  const { t } = await getT();
  const theme = v.look.theme;
  const mt: MenuTheme | null = theme ? { brand: theme.colors.brand, brandInk: v.look.ink, cream: theme.colors.cream, ink: theme.colors.ink, brass: theme.colors.brass } : null;

  const vendor = db.vendors.find((x) => x.id === v.vendorId)!;
  const reserve = reserveFor(db, me, { payAtPickup: v.payAtPickup }, vendor.maxUnitsPerOrder, n, t);
  const walk = walkView(db, outletId, n);
  const canWalk = !!walk; // a restaurant with its own kitchen can always be walked through (dishes not listed today show dimmed)
  const following = await isFollowing(me.id, v.vendorId);
  const others = v.siblings.filter((s) => s.outletId !== v.outletId);

  const hero = theme ? (
    // the restaurant's own shopfront, from the vendor side, with its name over it
    <section aria-label={v.plain} className="relative overflow-hidden rounded-[26px] border-[3px]" style={{ background: theme.hub.background, borderColor: theme.hub.border, color: "#fff", boxShadow: theme.hub.shadow }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${theme.door.dir}/facade.webp`} alt="" width={theme.door.w} height={theme.door.h} className="h-44 w-full object-cover sm:h-64" style={{ objectPosition: artOf(theme.id).focus }} />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: theme.colors.cream }}>{hoodLabel(t, v.area)}</p>
        <h1 className="k-display mt-1 leading-tight" style={{ fontSize: `clamp(2rem, 7vw, ${theme.hub.titleSize === "2rem" ? "3rem" : "3.4rem"})`, textShadow: "0 2px 14px rgba(0,0,0,.6)" }}>{v.plain}</h1>
      </div>
    </section>
  ) : (
    <section aria-label={v.plain} className="flex items-center gap-4">
      <RestaurantMark name={v.plain} tile={v.look.tile} ink={v.look.ink} logo={v.logo} className="h-16 w-16 rounded-3xl text-3xl" />
      <div className="min-w-0"><p className="eyebrow text-burgundy">{hoodLabel(t, v.area)}</p><h1 className="page-title !leading-tight">{v.plain}</h1></div>
    </section>
  );

  return (
    <div className={theme ? "k-root" : ""} data-kt={theme?.id} style={theme ? (themeVars(theme) as React.CSSProperties) : undefined}>
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <ExploreBackLink label={t("cx.r.back")} />
        {hero}
        {canWalk && <WalkInButton outletId={v.outletId} brand={theme?.colors.brand} ink={v.look.ink} />}

        <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4 text-sm text-ink">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Rating avg={v.rating ?? undefined} count={v.ratingCount} />
            {v.stats.dishes > 0 && <span className="font-semibold text-burgundy">{t("cx.r.stats", { dishes: t(v.stats.dishes === 1 ? "cx.nDishes1" : "cx.nDishes", { n: v.stats.dishes }), units: v.stats.units, pct: v.stats.bestDiscount })}</span>}
            {v.stats.closesInMin !== null && v.stats.closesInMin <= 45 && <span className="font-bold text-tomato">{t("cx.closesIn", { n: v.stats.closesInMin })}</span>}
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
            <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{v.address}</span>
            {v.hours && <span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden="true" />{t("cx.r.hours", { hours: v.hours })}</span>}
            {canNavigate(v)
              ? <a className="inline-flex min-h-[44px] items-center font-semibold text-tomato underline" href={directionsUrl({ lat: v.lat, lng: v.lng, geo: v.geo, address: v.address, name: v.plain })} target="_blank" rel="noreferrer">{t("listing.directions")}</a>
              : <span className="text-xs" data-testid="no-directions">{t("loc.demoPlace")}</span>}
          </p>
          <div className="flex flex-wrap items-center gap-3"><FollowButton vendorId={v.vendorId} initial={following} lat={v.lat} lng={v.lng} /><span className="hidden text-xs text-muted sm:inline">{t("follow.hint")}</span></div>
          {others.length > 0 && (
            <nav aria-label={t("cx.r.outlets")} className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <span className="text-xs font-bold text-muted">{t("cx.r.outlets")}</span>
              <Link href={`/c/restaurant/${v.outletId}`} aria-current="page" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-tomato bg-cream px-4 text-sm font-bold text-burgundy">{hoodLabel(t, v.area)}</Link>
              {others.map((o) => <Link key={o.outletId} href={`/c/restaurant/${o.outletId}`} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-line bg-white px-4 text-sm font-bold text-ink hover:border-tomato">{hoodLabel(t, o.area)}<span className="text-xs font-semibold text-muted">{t("cx.nDishes" + (o.live === 1 ? "1" : ""), { n: o.live })}</span></Link>)}
            </nav>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {v.sections.length === 0 && !theme && (
            <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-10 text-center text-ink">
              <p className="text-lg font-extrabold">{t("cx.r.empty.title")}</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{t("cx.r.empty.body", { name: v.plain })}</p>
              <Link href="/c" className="btn-outline mt-4 !min-h-[48px]">{t("cx.r.back")}</Link>
            </div>
          )}
          {(v.sections.length > 0 || v.soldOut.length > 0) && <RestaurantMenu sections={JSON.parse(JSON.stringify(v.sections))} soldOut={v.soldOut} theme={mt} reserve={reserve} restaurant={v.name} />}
          {/* a restaurant with its own kitchen: the signature dishes it has not listed today, in grey (so its menu is never empty) */}
          {theme && walk && <UnlistedMenu dishes={theme.dishes.filter((_, i) => !walk.dishes.some((d) => d.index === i))} restaurant={v.plain} none={v.sections.length === 0} />}
        </div>
      </div>
    </div>
  );
}
