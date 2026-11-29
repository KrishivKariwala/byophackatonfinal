"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Footprints, LocateFixed, Map as MapIcon, MapPin, RotateCcw, SlidersHorizontal, Sparkles, Store, UtensilsCrossed } from "lucide-react";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import { api } from "@/components/client";
import { useLive } from "@/components/LiveProvider";
import { DemoMap } from "@/components/DemoMap";
import { NEIGHBOURHOODS, type Neighbourhood } from "@/lib/geo";
import { EMPTY_FILTERS, MOODS, SORT_IDS, activeFilterCount, fromSearchParams, originOf, toSearchParams, type FilterState, type ViewId } from "@/lib/consumer/filters";
import type { ExploreItem, ExploreResult, WhyKey } from "@/lib/consumer/explore";
import { DishCard, DishPicture, DietMark, RestaurantCard, SkeletonCards, timing } from "./bits";
import { FilterPanel, type SavedFilter } from "./FilterPanel";
import { SearchBox } from "./SearchBox";
import { Sheet } from "./Sheet";
import { rememberExplore } from "./ExploreBackLink";
import { AlertsChip, SaveAlertButton, UsualCard, type UsualSlim } from "./ExploreExtras";
import { FeaturedStrip } from "./FeaturedStrip";
import type { FeaturedRestaurant } from "@/lib/consumer/showcase";

const SAVED = "sap-saved-filters";
const readSaved = (): SavedFilter[] => { try { const v = JSON.parse(localStorage.getItem(SAVED) ?? "[]"); return Array.isArray(v) ? v.filter((x) => x && typeof x.name === "string" && typeof x.qs === "string").slice(0, 8) : []; } catch { return []; } };
const writeSaved = (v: SavedFilter[]) => { try { localStorage.setItem(SAVED, JSON.stringify(v.slice(0, 8))); } catch { /* private mode */ } };

/**
 * The customer's Explore. One question: "What would you like to rescue?". Search and a few one-tap moods on top, then restaurants with their live dishes (or every dish,
 * or the map). Every choice lives in the page address, so Back, sharing and saved filters all just work. This is the plain, fast mode; the animated walk-in is a layer on top later.
 */
export function ExploreView({ initial, initialResult, hasMapKey, street = false, uid, usual = null, followsLive = 0, featured = [] }: { initial: FilterState; initialResult: ExploreResult; hasMapKey: boolean; street?: boolean; uid?: string; usual?: UsualSlim | null; followsLive?: number; featured?: FeaturedRestaurant[] }) {
  const { t } = useT();
  const { subscribe } = useLive();
  const [f, setF] = useState<FilterState>(initial);
  const [text, setText] = useState(initial.q);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [extra, setExtra] = useState<ExploreItem[]>([]); // pages loaded with "Show more"
  const [more, setMore] = useState(false);
  const loading = pending;
  const baseRes = initialResult;
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"" | "filters" | "where">("");
  const [saved, setSaved] = useState<SavedFilter[]>([]);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);
  const [decide, setDecide] = useState<{ open: boolean; busy: boolean; pick?: ExploreItem; why: WhyKey[]; seen: string[]; none?: boolean; err?: string }>({ open: false, busy: false, why: [], seen: [] });
  const qs = useMemo(() => toSearchParams(f).toString(), [f]);
  const first = useRef(true);
  useEffect(() => { rememberExplore(qs ? `?${qs}` : ""); }, [qs]);
  const skipPush = useRef(false);
  const lastPushed = useRef(toSearchParams(initial).toString()); // the address we last asked for (or arrived on)
  const baseRef = useRef(baseRes);
  const res: ExploreResult = useMemo(() => (extra.length ? { ...baseRes, items: [...baseRes.items, ...extra] } : baseRes), [baseRes, extra]);

  useEffect(() => { setSaved(readSaved()); }, []);
  const set = useCallback((patch: Partial<FilterState>) => setF((x) => ({ ...x, ...patch })), []);

  // The page address is the single source of truth: a change of choices replaces the address and the server sends the new results, so Back, forward, reload and a shared link all show exactly what was chosen.
  const go = useCallback((query: string) => { lastPushed.current = query; startTransition(() => router.replace(query ? `/c?${query}` : "/c", { scroll: false })); }, [router]);
  // new results arrived: pages loaded with "Show more" and any old error belong to the old results
  useEffect(() => { baseRef.current = baseRes; setExtra([]); setErr(null); setMore(false); }, [baseRes]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (skipPush.current) { skipPush.current = false; return; }
    const h = setTimeout(() => go(qs), 180);
    return () => clearTimeout(h);
  }, [qs, go]);
  // The address changed by something other than us (Back, forward, or tapping the Explore tab): take the choices from the address the server just rendered.
  useEffect(() => {
    const sq = toSearchParams(initial).toString();
    if (sq === lastPushed.current) return;
    lastPushed.current = sq;
    if (sq !== toSearchParams(f).toString()) { skipPush.current = true; setF(initial); setText(initial.q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the server sends a new address
  }, [initial]);
  // the search words: typing updates the list after a pause
  useEffect(() => { const h = setTimeout(() => setF((x) => (x.q === text ? x : { ...x, q: text })), 280); return () => clearTimeout(h); }, [text]);
  // sold-out and ended dishes drop out by themselves
  useEffect(() => {
    let h: ReturnType<typeof setTimeout>;
    const off = subscribe((e) => { if (e.type === "listing") { clearTimeout(h); h = setTimeout(() => startTransition(() => router.refresh()), 500); } });
    return () => { off(); clearTimeout(h); };
  }, [subscribe, router]);
  const loadMore = async () => {
    const mine = baseRes; // the results this page extends: if they change while it loads, the page belongs to old results and is dropped
    setMore(true); setErr(null);
    try {
      const r = await api<ExploreResult>(`/api/customer/explore?${qs}&offset=${res.items.length}`, undefined, "GET");
      if (baseRef.current === mine) setExtra((x) => [...x, ...r.items.filter((i) => !x.some((y) => y.id === i.id) && !mine.items.some((y) => y.id === i.id))]);
    } catch (e) { if (baseRef.current === mine) setErr((e as Error).message); }
    finally { if (baseRef.current === mine) setMore(false); }
  };

  const count = activeFilterCount(f);
  // The test version's five restaurants are the restaurants view of the plain (unsearched, unfiltered) Explore: nothing is listed twice below them. A search or a filter lists what it found instead.
  const showStrip = featured.length > 0 && f.q.trim() === "" && count === 0 && f.view === "restaurants";
  const clearAll = () => { setF({ ...EMPTY_FILTERS, hood: f.hood, gps: f.gps, view: f.view }); setText(""); };
  const closing = res.groups.filter((g) => g.firstCloseMin !== null && g.firstCloseMin <= 45).length;
  const origin = originOf(f);

  const useGps = () => {
    if (!("geolocation" in navigator)) { setGpsMsg(t("disc.gpsUnavailable")); return; }
    setGpsMsg(t("cx.locating"));
    navigator.geolocation.getCurrentPosition(
      (p) => { set({ hood: "gps", gps: { lat: p.coords.latitude, lng: p.coords.longitude } }); setGpsMsg(t("disc.gpsOk")); },
      () => setGpsMsg(t("disc.gpsDenied")), { timeout: 8000 });
  };

  const runDecide = async (seen: string[]) => {
    setDecide((d) => ({ ...d, open: true, busy: true, none: false, err: undefined, seen }));
    try {
      const r = await api<{ pick: ExploreItem; why: WhyKey[] } | null>(`/api/customer/explore?${qs}&decide=1${seen.length ? `&skip=${seen.join(",")}` : ""}`, undefined, "GET");
      setDecide((d) => (r ? { ...d, busy: false, pick: r.pick, why: r.why, seen: [...seen, r.pick.id] } : { ...d, busy: false, pick: undefined, none: true }));
    } catch (e) { setDecide((d) => ({ ...d, busy: false, err: (e as Error).message })); }
  };

  const views: { id: ViewId; Icon: typeof Store; key: string }[] = [{ id: "restaurants", Icon: Store, key: "cx.view.restaurants" }, { id: "dishes", Icon: UtensilsCrossed, key: "cx.view.dishes" }, { id: "map", Icon: MapIcon, key: "cx.view.map" }];
  const distinct = res.groups.length;
  const finding = res.total === 0 ? t("cx.finding0") : `${t("cx.finding", { dishes: t(res.total === 1 ? "cx.nDishes1" : "cx.nDishes", { n: res.total }), places: t(distinct === 1 ? "cx.nPlaces1" : "cx.nPlaces", { n: distinct }), km: f.radius })}${closing > 0 ? ` · ${t("cx.closingN", { n: closing })}` : ""}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-16 z-20 -mx-4 flex flex-col gap-2.5 bg-canvas/95 px-4 pb-3 pt-1 backdrop-blur sm:-mx-6 sm:px-6">
        <SearchBox value={text} onChange={setText} onCommit={(v) => { setText(v); set({ q: v }); }} qs={qs} />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:-mx-6 sm:px-6" role="group" aria-label={t("cx.moods")}>
          <button type="button" onClick={() => setSheet("where")} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-line bg-white px-4 text-sm font-bold text-ink">
            <MapPin size={16} aria-hidden="true" />{f.hood === "gps" ? t("cx.myLocation") : hoodLabel(t, f.hood)} · {t("cx.kmShort", { n: f.radius })}
          </button>
          <button type="button" data-testid="cx-filters" onClick={() => setSheet("filters")} className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold ${count ? "border-tomato bg-cream text-burgundy" : "border-line bg-white text-ink"}`}>
            <SlidersHorizontal size={16} aria-hidden="true" />{t("cx.filters")}{count > 0 && <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-tomato px-1 text-[11px] text-white" aria-label={t("cx.activeFilters", { n: count })}>{count}</span>}
          </button>
          <button type="button" data-testid="cx-decide" onClick={() => runDecide([])} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-tomato bg-white px-4 text-sm font-bold text-tomato"><Sparkles size={16} aria-hidden="true" />{t("cx.decide")}</button>
          {MOODS.map((m) => {
            const on = m.on(f);
            return <button key={m.id} type="button" aria-pressed={on} onClick={() => setF(on ? m.off(f) : m.set(f))}
              className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${on ? "border-tomato bg-tomato text-white" : "border-line bg-white text-ink hover:border-tomato"}`}>{t(`cx.mood.${m.id}`)}</button>;
          })}
        </div>
      </div>

      <div>
        <h1 className="text-[22px] font-extrabold leading-tight text-ink sm:page-title">{t("cx.title")}</h1>
        <p className="text-sm text-muted">{loading ? t("cx.updating") : finding}</p>
        <p className="sr-only" aria-live="polite">{loading ? "" : finding}</p>
        {res.fuzzy && !loading && <p className="mt-0.5 text-xs font-semibold text-burgundy">{t("cx.fuzzy")}</p>}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div role="group" aria-label={t("cx.view.label")} className="grid flex-1 grid-cols-3 gap-1 rounded-2xl bg-sand p-1 sm:max-w-md">
          {views.map(({ id, Icon, key }) => (
            <button key={id} type="button" aria-pressed={f.view === id} onClick={() => set({ view: id })}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold transition-colors ${f.view === id ? "bg-white text-tomato shadow-sm" : "text-muted hover:text-ink"}`}><Icon size={16} aria-hidden="true" className="shrink-0" />{t(key)}</button>
          ))}
        </div>
        <label className="hidden items-center gap-2 text-sm font-semibold text-muted sm:flex">{t("cx.sort")}
          <select value={f.sort} onChange={(e) => set({ sort: e.target.value as FilterState["sort"] })} className="input !min-h-[44px] !w-auto text-sm text-ink">
            {SORT_IDS.map((x) => <option key={x} value={x}>{t(`cx.sort.${x}`)}</option>)}
          </select>
        </label>
      </div>

      {street && (
        <Link href={f.q.trim() ? `/c/street?q=${encodeURIComponent(f.q.trim())}` : "/c/street"} className="flex min-h-[64px] items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-sm">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15"><Footprints size={20} /></span>
          <span className="min-w-0 flex-1"><b className="block truncate text-sm">{f.q.trim() ? t("cx.st.bannerQ", { q: f.q.trim() }) : t("cx.st.banner")}</b><span className="block truncate text-xs text-white/75">{t("cx.st.bannerBody")}</span></span>
          <span aria-hidden="true" className="text-lg font-extrabold">›</span>
        </Link>
      )}

      {showStrip && <FeaturedStrip items={featured} />}
      {uid && <AlertsChip uid={uid} followsLive={followsLive} />}
      {usual && !f.q.trim() && count === 0 && <UsualCard u={usual} />}
      {count > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-muted">{t("cx.activeFilters", { n: count })}</span>
          <button type="button" onClick={clearAll} className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 font-bold text-tomato hover:bg-cream"><RotateCcw size={14} aria-hidden="true" />{t("cx.clearAll")}</button>
        </div>
      )}

      {uid && (f.q.trim() || count > 0) && !loading && res.total > 0 && <SaveAlertButton uid={uid} qs={qs} label={f.q.trim() || t("cx.al.thisSearch")} />}

      <div aria-busy={loading}>
        {showStrip ? null : loading && res.items.length === 0 ? <SkeletonCards /> : res.total === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <p className="text-lg font-extrabold text-ink">{t("cx.empty.title")}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{count > 0 || f.q ? t("cx.empty.filtered") : t("cx.empty.none")}</p>
            {(count > 0 || f.q) && <button type="button" className="btn-primary mt-4 !min-h-[48px]" onClick={clearAll}>{t("cx.clearAll")}</button>}
            <p className="mt-5 text-xs font-bold text-muted">{t("cx.empty.try")}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">{["pizza", "biryani", "bread", "cake"].map((d) => <button key={d} type="button" onClick={() => { setText(t(`cx.dish.${d}`)); set({ q: t(`cx.dish.${d}`), diets: [], cuisines: [] }); }} className="min-h-[44px] rounded-full border-2 border-line bg-white px-4 text-sm font-bold">{t(`cx.dish.${d}`)}</button>)}</div>
          </div>
        ) : f.view === "map" ? (
          <DemoMap items={res.items.map((i) => ({ id: i.id, title: i.title, lat: i.outlet.lat, lng: i.outlet.lng, qty: i.qtyAvailable, price: i.rescuePrice, vendor: i.x.restaurantName }))} origin={origin} radiusKm={f.radius} hasMapKey={hasMapKey} />
        ) : f.view === "restaurants" ? (
          <ul className="flex flex-col gap-4">{res.groups.map((g) => <li key={g.key}><RestaurantCard g={g} /></li>)}</ul>
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{res.items.map((it) => <li key={it.id} className="flex"><DishCard item={it} /></li>)}</ul>
            {res.items.length < res.total && (
              <div className="mt-5 text-center"><button type="button" disabled={more} className="btn-outline !min-h-[48px] !px-8" onClick={() => loadMore()}>{more ? t("cx.updating") : t("cx.showMore", { n: res.total - res.items.length })}</button></div>
            )}
          </>
        )}
      </div>

      {err && (
        <div role="alert" className="rounded-2xl border border-tomato bg-white p-4 text-center">
          <p className="text-sm font-bold text-tomato">{err}</p>
          <button type="button" className="btn-outline mt-3 !min-h-[48px]" onClick={() => loadMore()}>{t("cx.retry")}</button>
        </div>
      )}

      <Sheet open={sheet === "filters"} onClose={() => setSheet("")} title={t("cx.filters")} labelledBy="cx-filters-h"
        footer={<div className="flex items-center gap-3"><button type="button" onClick={clearAll} className="min-h-[48px] rounded-xl px-3 text-sm font-bold text-tomato">{t("cx.clearAll")}</button><button type="button" onClick={() => setSheet("")} className="btn-primary !min-h-[48px] flex-1">{loading ? t("cx.updating") : t("cx.showN", { n: res.total })}</button></div>}>
        <FilterPanel f={f} set={set} cuisines={res.facets.cuisines} maxPrice={res.facets.maxPrice} saved={saved}
          onSave={(name) => { const next = [{ name, qs }, ...saved.filter((s) => s.name !== name)].slice(0, 8); setSaved(next); writeSaved(next); }}
          onApplySaved={(s) => { const n = fromSearchParams(new URLSearchParams(s.qs)); setF(n); setText(n.q); setSheet(""); }}
          onDeleteSaved={(name) => { const next = saved.filter((s) => s.name !== name); setSaved(next); writeSaved(next); }} />
      </Sheet>

      <Sheet open={sheet === "where"} onClose={() => setSheet("")} title={t("cx.where")} labelledBy="cx-where-h"
        footer={<button type="button" onClick={() => setSheet("")} className="btn-primary !min-h-[48px] w-full">{t("cx.done")}</button>}>
        <div className="flex flex-col gap-4">
          <button type="button" onClick={useGps} className="btn-outline !min-h-[48px] w-full"><LocateFixed size={18} aria-hidden="true" />{t("cx.useMyLocation")}</button>
          {gpsMsg && <p role="status" className="text-sm font-semibold text-burgundy">{gpsMsg}</p>}
          <label className="text-sm font-bold text-ink" htmlFor="cx-w-hood">{t("cx.f.area")}
            <select id="cx-w-hood" className="input mt-1 !min-h-[48px] w-full text-base" value={f.hood} onChange={(e) => e.target.value !== "gps" && set({ hood: e.target.value as Neighbourhood, gps: null })}>
              {f.hood === "gps" && <option value="gps">{t("cx.myLocation")}</option>}
              {Object.keys(NEIGHBOURHOODS).map((h) => <option key={h} value={h}>{hoodLabel(t, h)}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold text-ink" htmlFor="cx-w-km">{t("cx.f.within", { n: f.radius })}
            <input id="cx-w-km" type="range" min={0.5} max={10} step={0.5} value={Math.min(10, f.radius)} onChange={(e) => set({ radius: Number(e.target.value) })} className="mt-2 h-11 w-full accent-tomato" />
          </label>
        </div>
      </Sheet>

      <Sheet open={decide.open} onClose={() => setDecide((d) => ({ ...d, open: false }))} title={t("cx.decide.title")} labelledBy="cx-decide-h"
        footer={decide.pick ? <div className="flex gap-3"><button type="button" className="btn-outline !min-h-[48px] flex-1" disabled={decide.busy} onClick={() => runDecide(decide.seen)}>{t("cx.decide.another")}</button><Link href={`/c/listing/${decide.pick.id}`} className="btn-primary !min-h-[48px] flex-1">{t("cx.decide.go")}</Link></div> : undefined}>
        {decide.busy ? <SkeletonCards n={1} tall /> : decide.err ? <p role="alert" className="font-bold text-tomato">{decide.err}</p> : decide.none || !decide.pick ? (
          <p className="text-sm text-muted">{t("cx.decide.none")}</p>
        ) : (
          <div>
            <DishPicture item={decide.pick} className={`${decide.pick.imageUrl ? "aspect-[3/2]" : "aspect-[5/2]"} w-full rounded-2xl`} />
            <div className="mt-3 flex items-start gap-2"><DietMark diet={decide.pick.diet} className="mt-1" /><h3 className="text-lg font-extrabold leading-snug text-ink">{decide.pick.title}</h3></div>
            <p className="text-sm text-muted">{decide.pick.x.restaurantName.replace(/\s*\(Demo\)\s*$/, "")} · {hoodLabel(t, decide.pick.outlet.neighbourhood)}{decide.pick.distanceKm !== undefined ? ` · ${t("cx.km", { n: decide.pick.distanceKm.toFixed(1) })}` : ""}</p>
            <DecideFacts item={decide.pick} />
            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">{t("cx.decide.why")}</p>
            <ul className="mt-1.5 flex flex-wrap gap-2">{decide.why.map((w) => <li key={w} className="rounded-full bg-cream px-3 py-1.5 text-sm font-bold text-burgundy">{t(`cx.why.${w}`)}</li>)}</ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function DecideFacts({ item }: { item: ExploreItem }) {
  const { t, fmt } = useT();
  const tm = timing(item, t, fmt);
  return (
    <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="price-tag text-xl">{fmt.inr(item.rescuePrice)}</span><s className="text-sm tabular-nums text-muted">{fmt.inr(item.originalPrice)}</s>
      <span className="text-sm font-bold text-tomato">{t("bits.off", { pct: item.x.discountPct })}</span>
      <span className={`text-sm font-semibold ${tm.urgent ? "text-tomato" : "text-muted"}`}>{tm.text}</span>
      <span className="text-sm font-semibold text-muted">{t("cx.left", { n: item.qtyAvailable })}</span>
    </p>
  );
}
