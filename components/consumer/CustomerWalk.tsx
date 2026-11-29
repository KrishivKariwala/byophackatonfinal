"use client";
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
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Sparkles, UtensilsCrossed } from "lucide-react";
import type { KitchenTheme } from "@/lib/kitchen-themes";
import type { WalkDish } from "@/lib/consumer/walk";
import type { ExploreItem } from "@/lib/consumer/explore";
import { useT } from "@/components/I18n";
import { LanguageMenu } from "@/components/HeaderBar";
import { Door } from "@/components/kitchen/Door";
import { layoutFor } from "@/components/kitchen/scene/layouts";
import type { WalkApi } from "@/components/kitchen/scene/constants";
import { readableOn } from "@/lib/consumer/taxonomy";
import { DishDetail, type ReserveCommon } from "./DishDetail";
import { DishPicture, TilePhoto } from "./bits";
import { Sheet } from "./Sheet";
import { webglOk } from "./webgl";

// Three.js is large: it is fetched only on this screen, only in the browser (WebGL does not exist on the server).
const KitchenScene = dynamic(() => import("@/components/kitchen/scene/KitchenScene"), { ssr: false });

type Phase = "boot" | "door" | "walk";
export const WALK_PREF = "sap-walk-anim";
const DOOR_SEEN = "sap-walk-door";
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: the choice just is not remembered */ } },
};
const LAYER = "z-[90]"; // sheets sit above the full-screen walk

/**
 * The customer's walk-in: the restaurant's own 3D kitchen (the same door and scene its owner walks), showing the dishes that are on offer today with their real
 * price and stock. Tap a dish to see it and reserve it right there. The plain menu page is one tap away at all times ("Animations off"), and is used by itself when
 * the device cannot draw 3D or the person has asked for reduced motion.
 */
export function CustomerWalk({ theme, dishes, extras, reserve, restaurant, showDoor, fromStreet = false }: { theme: KitchenTheme; dishes: WalkDish[]; extras: ExploreItem[]; reserve: ReserveCommon; restaurant: { outletId: string; name: string; area: string }; showDoor: boolean; /** arrived by walking through this restaurant's door in the Walking Street: the door is already behind you */ fromStreet?: boolean }) {
  const { t, locale, fmt } = useT();
  const router = useRouter();
  const plainHref = `/c/restaurant/${restaurant.outletId}`;
  // The walk shows ALL of the restaurant's signature dishes (the room is built for them); the ones on offer today carry today's price and stock, the others are dimmed.
  // The theme is kept stable by id: a refresh of the page sends a new copy, and the scene must not be rebuilt for it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const live = useMemo<KitchenTheme>(() => theme, [theme.id]);
  const layout = useMemo(() => layoutFor(live), [live]);
  const byIndex = useMemo(() => new Map(dishes.map((d) => [d.index, d])), [dishes]);
  const nDishes = live.dishes.length;
  const [phase, setPhase] = useState<Phase>("boot");
  const [sheet, setSheet] = useState<number | null>(null); // the position of a signature dish in the kitchen (stable: it never shifts when stock changes)
  const [also, setAlso] = useState(false);
  const [credits, setCredits] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [moved, setMoved] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const dragged = useRef(false);
  const pending = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lookStart = useRef<{ x: number; y: number; lx: number; ly: number } | null>(null);
  const lookTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const api = useRef<WalkApi>({ progress: { current: 0 }, focus: { current: null }, look: { current: { x: 0, y: 0 } }, enter: { current: 0 }, busy: { current: false }, rest: { current: null }, shift: { current: { x: 0.17, y: 0 } } }).current;

  // ---- can this device walk in? (no 3D or reduced motion: the plain menu page)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!webglOk() || reduce) { router.replace(plainHref); return; }
    store.set(WALK_PREF, "on");
    try { sessionStorage.setItem(`sap-walk-auto-${restaurant.outletId}`, "1"); } catch { /* ignore */ } // Back from the walk must stay on the menu, however the walk was entered
    let seen = false; try { seen = sessionStorage.getItem(DOOR_SEEN) === "1"; } catch { /* no storage: show the door */ }
    if (fromStreet) { try { sessionStorage.setItem(DOOR_SEEN, "1"); } catch { /* ignore */ } api.enter.current = 1; setPhase("walk"); }
    else if (showDoor || !seen) setPhase("door"); else { api.enter.current = 1; setPhase("walk"); }
    Promise.all(live.fonts.load.map((f) => document.fonts.load(f.font, f.text))).then(() => setFontsReady(true)).catch(() => setFontsReady(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const fit = () => { const w = window.innerWidth; api.shift.current = w >= 820 ? { x: 0.17, y: 0 } : { x: 0, y: 0.2 }; setPortrait(w / window.innerHeight < 0.9); };
    fit(); window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit);
  }, [api]);
  useEffect(() => { api.busy.current = sheet != null || also || credits; }, [api, sheet, also, credits]);
  // while the door is closed nothing in the kitchen can be seen: once drawn, stop drawing frames until the door is touched
  useEffect(() => {
    if (phase !== "door" || !ready) { if (phase !== "door") setPaused(false); return; }
    const h = setTimeout(() => setPaused(true), 2500);
    return () => clearTimeout(h);
  }, [phase, ready]);
  // the site's own header and footer sit under the walk: out of keyboard reach while it is open
  useEffect(() => {
    const main = document.querySelector("main"); const sibs = Array.from(main?.parentElement?.children ?? []).filter((e) => e !== main && /^(HEADER|FOOTER)$/.test(e.tagName));
    sibs.forEach((e) => e.setAttribute("inert", ""));
    return () => sibs.forEach((e) => e.removeAttribute("inert"));
  }, []);
  useEffect(() => { if (phase === "walk") scroller.current?.focus({ preventScroll: true }); }, [phase]);

  // ---- walking and looking (as the owner's kitchen does)
  const focusDish = useCallback((i: number, walk: boolean) => {
    if (i < 0 || i >= nDishes) return; // the room may have more places than the restaurant has dishes
    const open = () => { api.focus.current = i; api.rest.current = null; setSheet(i); };
    const el = scroller.current;
    if (walk && el) {
      const max = Math.max(1, el.scrollHeight - el.clientHeight), want = layout.pForDish(i);
      if (Math.abs(api.progress.current - want) > 0.03) { api.focus.current = null; setSheet(null); pending.current = i; el.scrollTo({ top: want * max, behavior: "smooth" }); return; }
    }
    open();
  }, [api, layout, nDishes]);
  const closeSheet = useCallback((manual: boolean) => { if (manual) api.rest.current = api.progress.current; api.focus.current = null; setSheet(null); }, [api]);
  const onDown = (e: React.PointerEvent) => { dragged.current = false; lookStart.current = { x: e.clientX, y: e.clientY, lx: api.look.current.x, ly: api.look.current.y }; if (lookTimer.current) clearTimeout(lookTimer.current); };
  const onMove = (e: React.PointerEvent) => {
    const s = lookStart.current; if (!s || sheet != null) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragged.current = true;
    if (Math.abs(dx) > 4 && Math.abs(dx) > Math.abs(dy) * 0.8) api.look.current = { x: Math.max(-0.75, Math.min(0.75, s.lx + (dx / window.innerWidth) * 2.6)), y: Math.max(-0.22, Math.min(0.22, s.ly + (dy / window.innerHeight) * 0.9)) };
  };
  const onUp = () => { lookStart.current = null; lookTimer.current = setTimeout(() => { api.look.current = { x: 0, y: 0 }; }, 2600); };

  const animationsOff = () => { store.set(WALK_PREF, "off"); router.push(plainHref); };
  const sel = sheet != null ? (byIndex.get(sheet) ?? null) : null; // today's listing for the dish in the sheet, if it is still on offer
  const brandInk = readableOn(theme.colors.brand); // white or dark text, whichever reads on this restaurant's brand colour
  const aria = t("cx.w.aria", { name: restaurant.name });
  const sceneOn = phase === "door" || phase === "walk";
  const vars = { ["--k-brand" as string]: theme.colors.brand, ["--k-dark" as string]: theme.colors.brandDark, ["--k-accent" as string]: theme.colors.accent, ["--k-cream" as string]: theme.colors.cream, ["--k-wood" as string]: theme.colors.wood, ["--k-ink" as string]: theme.colors.ink, ["--k-brass" as string]: theme.colors.brass };

  return (
    <div ref={root} data-kt={theme.id} className="k-root fixed inset-0 z-[60] overflow-hidden" style={vars}>
      {sceneOn && (
        <>
          <KitchenScene theme={live} api={api} tags={tags} eventSource={root} fontsReady={fontsReady} portrait={portrait} paused={paused}
            onTap={(i) => { if (!dragged.current) focusDish(i, true); }} onPlate={(i) => { if (!dragged.current) focusDish(i, true); }}
            onAutoFocus={(i) => focusDish(i, false)} onUnfocus={() => closeSheet(false)} onHover={setHover} onReady={() => setReady(true)} />
          <div className="k-vignette pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" />
          {/* the scroll track: scroll or swipe anywhere to walk; drag sideways to look around */}
          <div ref={scroller} data-k-bg role="region" tabIndex={0} aria-label={aria} className="k-scene-area absolute inset-0 z-10 overflow-y-auto" style={{ touchAction: "pan-y", overscrollBehavior: "contain" }}
            onScroll={(e) => { const el = e.currentTarget; api.progress.current = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight); if (!moved && el.scrollTop > 30) setMoved(true);
              if (pending.current != null) { if (settle.current) clearTimeout(settle.current); settle.current = setTimeout(() => { const i = pending.current; pending.current = null; if (i != null) focusDish(i, false); }, 220); } }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <div style={{ height: `${Math.round(live.scrollPerDish * nDishes)}%` }} />
          </div>
          {/* each dish's tag: its name, today's price and how many are left, moved over the dish by the scene every frame */}
          <div data-k-bg className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true" style={{ opacity: phase === "door" ? 0 : 1, transition: "opacity .6s ease" }}>
            {live.dishes.map((dish, i) => {
              const d = byIndex.get(i);
              return (
                <div key={dish.id} data-k-ui className="k-tag" ref={(el) => { tags.current[i] = el; }}>
                  <button type="button" tabIndex={-1} onClick={() => focusDish(i, true)}
                    className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border-2 py-1.5 pl-2.5 pr-3.5 shadow-[0_8px_22px_rgba(0,0,0,.45)]" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", color: "var(--k-ink)" }}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: dish.veg ? "#1a8f3c" : "#c0392b" }} />
                    <span className="k-display text-[15px] leading-none">{t(dish.nameKey)}</span>
                    {d ? (
                      <>
                        <span className="text-xs font-bold">{fmt.inr(d.item.rescuePrice)}</span>
                        <span className="rounded-full px-1.5 text-[11px] font-extrabold" style={{ background: d.item.qtyAvailable <= 2 ? "#a81d1d" : "var(--k-brand)", color: d.item.qtyAvailable <= 2 ? "#fff" : brandInk }}>{t("cx.left", { n: d.item.qtyAvailable })}</span>
                      </>
                    ) : <span className="rounded-full bg-black/10 px-1.5 text-[11px] font-extrabold">{t("cx.w.notToday")}</span>}
                  </button>
                </div>
              );
            })}
          </div>
          {!ready && phase !== "door" && <p role="status" className="pointer-events-none absolute inset-0 z-[5] grid place-items-center text-sm font-bold text-white/80">{t("kitchen.loading")}</p>}
        </>
      )}

      {/* top bar */}
      {phase !== "door" && phase !== "boot" && (
        <header data-k-ui data-k-bg className="pointer-events-none absolute inset-x-0 top-0 z-40 flex flex-wrap items-center gap-1.5 p-2.5 sm:gap-2 sm:p-3">
          <Link href={plainHref} aria-label={t("cx.w.back")} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border-2 shadow-lg" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", color: "var(--k-brand)" }}><ChevronLeft size={20} aria-hidden="true" /></Link>
          <b className="k-display hidden px-1 text-xl text-white sm:block" style={{ textShadow: "0 2px 10px #000" }}>{restaurant.name}</b>
          <span className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border-2 px-4 text-sm font-extrabold shadow-lg" style={{ background: "var(--k-brand)", borderColor: "var(--k-brass)", color: brandInk }}>{restaurant.area}</span>
          {extras.length > 0 && (
            <button type="button" onClick={() => setAlso(true)} className="pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3.5 text-sm font-extrabold shadow-lg" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", color: "var(--k-brand)" }}>
              <UtensilsCrossed size={16} aria-hidden="true" />{t("cx.w.also", { n: extras.length })}
            </button>
          )}
          <div className="pointer-events-auto ml-auto flex items-center gap-1.5">
            <div className="rounded-full border-2 px-1 shadow-lg" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)" }}><LanguageMenu current={locale} /></div>
            <button type="button" onClick={animationsOff} className="flex min-h-[44px] items-center gap-1.5 rounded-full border-2 px-3 text-xs font-extrabold shadow-lg sm:text-sm" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", color: "var(--k-brand)" }}>
              <Sparkles size={16} aria-hidden="true" /><span>{t("cx.w.off")}</span>
            </button>
          </div>
        </header>
      )}

      {phase === "walk" && sheet == null && !moved && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex flex-col items-center gap-1 px-4 text-center k-pop" style={{ textShadow: "0 2px 10px #000" }}>
          <p className="text-sm font-bold text-white sm:text-base">{t("kitchen.hint.walk")}</p>
          <p className="text-xs font-semibold text-white/75">{t("kitchen.hint.look")}</p>
        </div>
      )}

      {/* dish dots: jump to a dish */}
      {phase === "walk" && (
        <nav data-k-ui aria-label={t("cx.w.dishes")} data-k-bg className="absolute left-0.5 top-1/2 z-30 flex -translate-y-1/2 flex-col">
          {live.dishes.map((dish, i) => (
            <button key={dish.id} type="button" aria-label={`${t(dish.nameKey)}${byIndex.has(i) ? "" : `, ${t("cx.w.notToday")}`}`} aria-current={sheet === i} onClick={() => focusDish(i, true)} className="group flex h-11 w-11 items-center justify-center">
              <span className="block rounded-full border-2 transition-all" style={{ width: sheet === i ? 16 : 11, height: sheet === i ? 16 : 11, borderColor: "var(--k-cream)", background: sheet === i ? "var(--k-brass)" : byIndex.has(i) ? "transparent" : "rgba(255,255,255,.25)" }} />
              <span className="pointer-events-none absolute left-11 hidden whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold group-hover:inline-block group-focus-visible:inline-block" style={{ background: "var(--k-cream)", color: "var(--k-ink)" }}>{t(dish.nameKey)}</span>
            </button>
          ))}
        </nav>
      )}

      {(phase === "walk" || phase === "door") && phase === "walk" && (
        <button type="button" data-k-ui data-k-bg onClick={() => setCredits(true)} className="absolute bottom-3 right-3 z-20 min-h-[44px] rounded-full bg-black/55 px-3.5 text-xs font-bold text-white hover:bg-black/70">{t("kitchen.credits")}</button>
      )}
      {fromStreet && <div aria-hidden="true" className="street-in pointer-events-none absolute inset-0 z-[96]" />}
      {phase === "door" && <Door theme={live} onAwake={() => setPaused(false)} onOpening={() => { api.enter.current = 1; }} onDone={() => { try { sessionStorage.setItem(DOOR_SEEN, "1"); } catch { /* ignore */ } setPhase("walk"); }} onSkip={() => { api.enter.current = 1; try { sessionStorage.setItem(DOOR_SEEN, "1"); } catch { /* ignore */ } setPhase("walk"); }} />}
      {phase === "door" && <div data-k-ui className="absolute left-2.5 top-2.5 z-[95] sm:left-3 sm:top-3"><Link href={plainHref} aria-label={t("cx.w.back")} className="grid h-11 w-11 place-items-center rounded-full border-2 shadow-lg" style={{ background: "var(--k-cream)", borderColor: "var(--k-brass)", color: "var(--k-brand)" }}><ChevronLeft size={20} aria-hidden="true" /></Link></div>}
      <p className="sr-only" aria-live="polite">{hover != null && live.dishes[hover] ? t(live.dishes[hover].nameKey) : ""}</p>

      <Sheet open={sheet != null} layer={LAYER} onClose={() => closeSheet(true)} title={sheet != null ? (sel ? sel.item.title : t(live.dishes[sheet].nameKey)) : ""} labelledBy="cx-walk-dish-h">
        {sheet != null && (sel
          ? <DishDetail key={sel.item.id} item={sel.item} reserve={reserve} photo={live.dishes[sheet].photos[0]?.src} />
          : (
            <div className="flex flex-col gap-3">
              <TilePhoto title={t(live.dishes[sheet].nameKey)} restaurant={restaurant.name} tile={theme.colors.brand} ink={brandInk} src={live.dishes[sheet].photos[0]?.src} className="aspect-[3/2] w-full rounded-2xl" />
              <p className="rounded-xl bg-sand p-3 text-sm font-semibold text-ink">{t("cx.w.notTodayBody", { name: restaurant.name })}</p>
              <Link href={plainHref} className="inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.w.back")}</Link>
            </div>
          ))}
      </Sheet>
      <Sheet open={also} layer={LAYER} onClose={() => setAlso(false)} title={t("cx.w.alsoTitle")} labelledBy="cx-walk-also-h">
        <p className="mb-3 text-sm text-muted">{t("cx.w.alsoNote", { name: restaurant.name })}</p>
        <ul className="flex flex-col gap-2">
          {extras.map((it) => (
            <li key={it.id}>
              <Link href={`/c/listing/${it.id}`} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-line p-2.5 hover:shadow-md">
                <DishPicture item={it} compact className="h-14 w-14 shrink-0 rounded-lg" />
                <span className="min-w-0 flex-1"><b className="block truncate text-sm text-ink">{it.title}</b><span className="text-xs text-muted">{t("cx.left", { n: it.qtyAvailable })}</span></span>
                <span className="price-tag text-sm">{fmt.inr(it.rescuePrice)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
      <Sheet open={credits} layer={LAYER} onClose={() => setCredits(false)} title={t("kitchen.credits")} labelledBy="cx-walk-credits-h">
        <p className="text-sm text-muted">{t("kitchen.credits.intro")} {t("kitchen.photo.note")}</p>
        <ul className="mt-3 divide-y divide-line text-sm">
          {live.dishes.flatMap((d) => d.photos).map((p) => <li key={p.src} className="py-2"><span className="font-bold text-ink">{p.title}</span><span className="block text-xs text-muted">{t("kitchen.photo.credit", { author: p.author, license: p.license })}</span></li>)}
        </ul>
      </Sheet>
    </div>
  );
}
