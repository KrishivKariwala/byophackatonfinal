import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, Radio } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { sweep } from "@/lib/services";
import { readDb, now } from "@/lib/store";
import { liveHref, liveListings, pageWindow, parseLive } from "@/lib/consumer/live";
import { DietMark, RestaurantMark, TilePhoto } from "@/components/consumer/bits";
import { LiveFilters } from "@/components/consumer/LiveFilters";
import { hoodLabel } from "@/components/i18n-helpers";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.liveListings") };
}

/**
 * Live listings: every dish that can be picked up right now, as a plain paged list (no 3D, no map), for browsing without going into a restaurant.
 * Server-rendered from the address, so it works without scripts and a refresh stays on the same page; open pages refresh by themselves when a restaurant lists or sells out.
 */
export default async function LiveListings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePage("customer");
  await sweep();
  const { t, fmt } = await getT();
  const q = parseLive(await searchParams);
  const db = await readDb();
  const res = liveListings(db, q, now(db));
  const here = { ...q, page: res.page };
  const filtered = !!(q.q || q.diet);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow flex items-center gap-1.5 text-burgundy"><Radio size={14} aria-hidden="true" />{t("live.eyebrow")}</p>
          <h1 className="page-title">{t("live.title")}</h1>
          <p className="text-sm text-muted">{t("live.sub")}</p>
        </div>
        <p className="text-sm font-semibold" data-testid="live-summary" role="status">
          {res.total === 0 ? t("live.none") : t("live.summary", { from: fmt.number(res.from), to: fmt.number(res.to), total: fmt.number(res.total), r: fmt.number(res.restaurants) })}
        </p>
      </div>

      <LiveFilters q={here} />

      {res.total === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-8 text-center" data-testid="live-empty">
          <h2 className="editorial text-2xl">{filtered ? t("live.emptySearch") : t("live.empty")}</h2>
          <p className="text-sm text-muted">{filtered ? t("live.emptySearchHelp") : t("live.emptyHelp")}</p>
          {filtered && <Link href="/c/live" className="btn-outline !min-h-[44px]">{t("live.clear")}</Link>}
        </div>
      ) : (
        <ol className="flex flex-col gap-3" aria-label={t("live.listLabel")} data-testid="live-list">
          {res.rows.map((it) => {
            const left = it.qtyAvailable;
            return (
              <li key={it.id} className="card grid grid-cols-[72px_1fr] items-center gap-x-3 gap-y-2 p-3 sm:grid-cols-[88px_1fr_auto] sm:p-4" data-testid="live-row" data-listing={it.id}>
                <TilePhoto compact title={it.title} restaurant={it.x.restaurantName} tile={it.x.tile} ink={it.x.tileInk} surprise={it.surpriseBag} src={it.imageUrl} className="h-[72px] w-[72px] rounded-xl sm:h-[88px] sm:w-[88px]" />
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-base font-extrabold leading-tight sm:text-lg">
                    <DietMark diet={it.diet} />
                    <Link href={`/c/listing/${it.id}`} className="min-w-0 break-words underline-offset-2 hover:underline">{it.title}</Link>
                  </h2>
                  <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-muted">
                    <RestaurantMark name={it.x.restaurantName} tile={it.x.tile} ink={it.x.tileInk} logo={it.x.logo} className="h-5 w-5 rounded-full text-[10px]" />
                    <Link href={`/c/restaurant/${it.outletId}`} className="truncate font-semibold hover:underline">{it.x.restaurantName.replace(/\s*\(Demo\)\s*$/, "")}</Link>
                    <span aria-hidden="true">·</span><span className="truncate">{hoodLabel(t, it.x.area)}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden="true" />{t("live.pickup", { window: fmt.window(it.windowStart, it.windowEnd) })}</span>
                    <span className={left <= 2 ? "text-tomato" : ""}>{t("live.left", { n: left })}</span>
                    {it.x.closesInMin <= 30 && it.x.isOpen && <span className="text-tomato">{t("live.closing", { n: it.x.closesInMin })}</span>}
                  </p>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                  <p className="text-right">
                    <span className="text-xl font-extrabold">{it.rescuePrice > 0 ? fmt.inr(it.rescuePrice) : t("live.free")}</span>
                    {it.originalPrice > it.rescuePrice && <span className="ml-2 text-sm text-muted line-through"><span className="sr-only">{t("live.was")} </span>{fmt.inr(it.originalPrice)}</span>}
                    {it.x.discountPct > 0 && <span className="ml-2 chip bg-cream text-burgundy">{t("live.off", { n: it.x.discountPct })}</span>}
                  </p>
                  <Link href={`/c/listing/${it.id}`} className="btn-primary !min-h-[44px] !py-2">{t("live.reserve")}</Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {res.pages > 1 && (
        <nav aria-label={t("live.pages")} className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" data-testid="live-page-of">{t("live.pageOf", { page: res.page, pages: res.pages })}</p>
          <ul className="flex flex-wrap items-center gap-1.5">
            <li>{res.page > 1
              ? <Link href={liveHref(q, { page: res.page - 1 })} rel="prev" className="btn-outline !min-h-[44px] !py-2"><ChevronLeft size={16} aria-hidden="true" />{t("live.prev")}</Link>
              : <span className="btn-outline pointer-events-none !min-h-[44px] !py-2 opacity-50" aria-disabled="true"><ChevronLeft size={16} aria-hidden="true" />{t("live.prev")}</span>}</li>
            {pageWindow(res.page, res.pages).map((p, i) => p === "gap"
              ? <li key={`g${i}`} aria-hidden="true" className="px-1 text-muted">…</li>
              : <li key={p}>
                  <Link href={liveHref(q, { page: p })} aria-current={p === res.page ? "page" : undefined} aria-label={t("live.goPage", { n: p })}
                    className={`grid h-11 min-w-11 place-items-center rounded-full border-2 px-3 text-sm font-bold ${p === res.page ? "border-tomato bg-tomato text-white" : "border-line bg-white text-ink hover:border-tomato"}`}>{p}</Link>
                </li>)}
            <li>{res.page < res.pages
              ? <Link href={liveHref(q, { page: res.page + 1 })} rel="next" className="btn-outline !min-h-[44px] !py-2">{t("live.next")}<ChevronRight size={16} aria-hidden="true" /></Link>
              : <span className="btn-outline pointer-events-none !min-h-[44px] !py-2 opacity-50" aria-disabled="true">{t("live.next")}<ChevronRight size={16} aria-hidden="true" /></span>}</li>
          </ul>
        </nav>
      )}
    </div>
  );
}
