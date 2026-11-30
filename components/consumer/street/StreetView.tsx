"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Cloud, CloudFog, CloudLightning, CloudRain, DoorOpen, List, Moon, Search, Sun, Sunrise, Sunset, Volume2, VolumeX, X, Footprints } from "lucide-react";
import { useT } from "@/components/I18n";
import { useLive } from "@/components/LiveProvider";
import type { StreetView as StreetData, StreetShop } from "@/lib/consumer/street";
import type { KitchenTheme } from "@/lib/kitchen-themes";
import type { WalkDish } from "@/lib/consumer/walk";
import type { ExploreItem } from "@/lib/consumer/explore";
import type { ReserveCommon } from "../DishDetail";
import type { Sky, Light, Weather } from "@/lib/consumer/weather";
import { RestaurantCard } from "../bits";
import { LookPad } from "../LookPad";
import { webglOk } from "../webgl";
import { StreetLane, shopHref, streetEntryHref } from "./StreetLane";
import { streetLook } from "./look";
import { PLOTS, progressFor } from "./geometry";
import type { StreetApi } from "./StreetScene3D";
import { LOOK_PITCH, LOOK_YAW } from "./scene/Rig";
import { makeAmbience, type Ambience } from "./scene/sound";
import { SceneBoundary } from "./SceneBoundary";

// Three.js is large: it is fetched only when the 3D street is opened, and only in the browser.
const StreetScene3D = dynamic(() => import("./StreetScene3D"), { ssr: false });
// The restaurant's kitchen, built under the street while the customer walks up to the door, so the door leads straight into it (one flow, no page change). Also fetched only here.
const CustomerWalk = dynamic(() => import("../CustomerWalk").then((m) => m.CustomerWalk), { ssr: false });
/** what a kitchen needs, as the walk-in API sends it */
interface WalkPayload { theme: KitchenTheme; dishes: WalkDish[]; extras: ExploreItem[]; reserve: ReserveCommon; restaurant: { outletId: string; name: string; area: string } }

export const STREET_PREF = "sap-street-mode";
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: the choice is just not remembered */ } },
};
const SKY_ICON: Record<Sky, typeof Sun> = { clear: Sun, cloudy: Cloud, rain: CloudRain, storm: CloudLightning, fog: CloudFog };
const LIGHT_ICON: Record<Light, typeof Sun> = { day: Sun, dawn: Sunrise, dusk: Sunset, night: Moon };
const DEMOS: { id: string; key: string }[] = [{ id: "", key: "cx.st.demo.live" }, { id: "rain", key: "cx.st.demo.rain" }, { id: "storm", key: "cx.st.demo.storm" }, { id: "clear", key: "cx.st.demo.clear" }, { id: "dusk", key: "cx.st.demo.dusk" }, { id: "night", key: "cx.st.demo.night" }];

/**
 * The Walking Street. A swipe lane of shopfronts (light, works on any phone) with a plain list of the same shops beneath it, always; on a capable laptop it opens as
 * a 3D street you scroll down. Searching builds a street of the shops that have a matching dish today, with the other matching restaurants listed beside it.
 */
export function StreetView({ view, weather, demo, demoSel }: { view: StreetData; weather: Weather; demo: boolean; demoSel: string }) {
  const { t, fmt } = useT();
  const router = useRouter();
  const { shops, others, q } = view;
  const look = useMemo(() => streetLook(weather.sky, weather.light), [weather.sky, weather.light]);
  const [mode, setMode] = useState<"lane" | "3d">("lane");
  const [can3d, setCan3d] = useState(false);
  const [near, setNear] = useState<number | null>(0);
  const [entering, setEntering] = useState<number | null>(null);
  const [quality, setQuality] = useState<"high" | "low">("high");
  const [reduce, setReduce] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const walkBtn = useRef<HTMLButtonElement>(null);
  const prevMode = useRef<"lane" | "3d">("lane");
  const fade = useRef<HTMLDivElement>(null);
  const amb = useRef<Ambience | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0); // how much of the street's pictures have arrived (0 to 100)
  // the way into a kitchen: it is fetched ahead, built under the street when the walk to the door starts, and revealed when the doorway light fills the screen
  const walks = useRef(new Map<string, Promise<WalkPayload | null>>());
  const [kitchen, setKitchen] = useState<WalkPayload | null>(null);
  const [mountKitchen, setMountKitchen] = useState(false);
  const [kitchenReady, setKitchenReady] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [streetGone, setStreetGone] = useState(false);
  const [kitchenFail, setKitchenFail] = useState(false);
  const revealedRef = useRef(false), pushed = useRef(false), enteringRef = useRef<number | null>(null), kitchenReadyRef = useRef(false);
  const kitchenLayer = useRef<HTMLDivElement>(null), firstKitchen = useRef(true);
  const [text, setText] = useState(q);
  const page = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const api = useRef<StreetApi>({ progress: { current: 0 }, look: { current: { x: 0, y: 0, hold: false, t: 0 } } }).current;
  useEffect(() => setText(q), [q]);

  // ---- can this device walk the street in 3D? Everything that can draw it does (a phone too), unless the person asked for less motion, has data saver on, or chose the lane;
  // the lane is always one tap away. A roomy laptop gets the full look, a phone a lighter one.
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const ok = shops.length > 0 && !rm && !nav.connection?.saveData && webglOk();
    setCan3d(ok); setReduce(rm);
    let slowBefore = false; try { slowBefore = sessionStorage.getItem("sap-street-slow") === "1"; } catch { /* no storage */ }
    setQuality(!slowBefore && window.innerWidth >= 900 && (nav.deviceMemory ?? 8) >= 4 && (navigator.hardwareConcurrency ?? 8) >= 4 ? "high" : "low");
    const pref = store.get(STREET_PREF), lowEnd = (nav.deviceMemory ?? 8) <= 2;
    if (ok && (pref === "3d" || (pref == null && !lowEnd))) setMode("3d");
  }, [shops.length]);
  // a new search or weather builds a new street: back to the start of it
  const key = shops.map((s) => s.themeId).join(",");
  useEffect(() => { api.progress.current = 0; api.look.current = { x: 0, y: 0, hold: false, t: 0 }; setNear(0); resetKitchen(); if (scroller.current) scroller.current.scrollTop = 0; }, [key, api]); // eslint-disable-line react-hooks/exhaustive-deps
  // closing the 3D street: keyboard focus goes back to the button that opens it
  useEffect(() => { if (prevMode.current === "3d" && mode === "lane") walkBtn.current?.focus(); prevMode.current = mode; }, [mode]);
  useEffect(() => { if (mode === "3d" && shops.length === 0) setMode("lane"); }, [mode, shops.length]);
  // while the 3D street is open, the page under it is out of keyboard reach
  useEffect(() => {
    if (mode !== "3d") return;
    // (the phone's bottom bar is a <nav> beside the page, so it goes too)
    const els = [page.current, ...Array.from(document.querySelectorAll("header, footer, nav")).filter((e) => !root.current?.contains(e) && !e.contains(root.current))].filter(Boolean) as Element[];
    els.forEach((e) => e.setAttribute("inert", ""));
    document.documentElement.setAttribute("data-street-open", "");
    scroller.current?.focus({ preventScroll: true });
    return () => { els.forEach((e) => e.removeAttribute("inert")); document.documentElement.removeAttribute("data-street-open"); };
  }, [mode]);

  // ---- walking into a restaurant is ONE movement: the street walks up to the door, the owner's door leaves swing open, the doorway light fills the screen, and the kitchen (already built
  // under the street, the whole time) comes out of that light with its own push-in. No page loads in the middle and the door is not shown twice.
  const loadWalk = useCallback((outletId: string) => {
    let p = walks.current.get(outletId);
    if (!p) {
      p = fetch(`/api/customer/walk?outlet=${encodeURIComponent(outletId)}`, { credentials: "same-origin" }).then((r) => r.json()).then((j) => (j?.ok ? (j.data as WalkPayload) : null)).catch(() => null);
      walks.current.set(outletId, p);
      p.then((d) => { if (!d) walks.current.delete(outletId); });
    }
    return p;
  }, []);
  // The kitchens fetched ahead of time are a copy of the restaurant's menu at that moment. When a dish is listed, sold out, cancelled or ordered by anyone, the live stream says so
  // (a "listing" or "reservation" event): the copies are thrown away and the kitchen that is on screen (or built under the street) is fetched again, so a customer who is looking at the
  // street, or standing in a kitchen they walked into from it, sees the vendor's change within about a second without reloading.
  const { subscribe } = useLive();
  const kitchenOutlet = useRef<string | null>(null);
  useEffect(() => { kitchenOutlet.current = kitchen?.restaurant.outletId ?? null; }, [kitchen]);
  useEffect(() => {
    let h: ReturnType<typeof setTimeout> | undefined;
    const off = subscribe((e) => {
      if (e.type !== "listing" && e.type !== "reservation") return;
      clearTimeout(h);
      h = setTimeout(() => {
        walks.current.clear();
        const id = kitchenOutlet.current; if (!id) return;
        loadWalk(id).then((d) => { if (d && kitchenOutlet.current === id) setKitchen(d); });
      }, 400);
    });
    return () => { clearTimeout(h); off(); };
  }, [subscribe, loadWalk]);
  const resetKitchen = useCallback(() => {
    revealedRef.current = false; pushed.current = false; enteringRef.current = null; setKitchenFail(false);
    setKitchen(null); setMountKitchen(false); setKitchenReady(false); setArrived(false); setRevealed(false); setStreetGone(false); setEntering(null);
    kitchenReadyRef.current = false;
    if (fade.current) { fade.current.style.transition = "none"; fade.current.style.opacity = "0"; }
    if (kitchenLayer.current) { kitchenLayer.current.style.opacity = "0"; kitchenLayer.current.style.pointerEvents = "none"; }
  }, []);
  const choose = (m: "lane" | "3d") => { store.set(STREET_PREF, m); setReady(false); resetKitchen(); setMode(m); };
  const start = useCallback((i: number) => {
    const shop = shops[i]; if (!shop || entering != null) return;
    if (reduce) { router.push(streetEntryHref(shop)); return; }
    revealedRef.current = false; setKitchenFail(false); setArrived(false); setRevealed(false);
    // the kitchen of this restaurant may already be built (it is, when the visitor has been looking at the door for a moment): then nothing is built during the walk at all
    if (kitchen?.restaurant.outletId !== shop.outletId) { setKitchenReady(false); setKitchen(null); setMountKitchen(quality === "high"); } // (a phone builds it a moment later, so two scenes are never in memory for long)
    enteringRef.current = i; setEntering(i);
    loadWalk(shop.outletId).then((d) => { if (d) setKitchen(d); else setKitchenFail(true); });
  }, [router, shops, reduce, entering, quality, loadWalk, kitchen]);
  const entered = useCallback(() => setArrived(true), []);
  const ready3d = useCallback(() => setReady(true), []);
  // the street measures its own smoothness: on a machine that cannot keep it up, it drops to the lighter look (no shadows, no mirror road, no soft edges) by itself and remembers that for the visit
  const visibleSince = useRef(typeof performance === "undefined" ? 0 : performance.now());
  useEffect(() => { const f = () => { visibleSince.current = performance.now(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  const busyRef = useRef(false); // the kitchen is being built under the street, or the visitor is walking in: a slow moment then says nothing about the machine
  const slow = useCallback(() => { if (busyRef.current || document.hidden || performance.now() - visibleSince.current < 10000) return; /* (a tab that was in the background runs slowly for a while, which says nothing about the machine) */ setQuality("low"); try { sessionStorage.setItem("sap-street-slow", "1"); } catch { /* no storage */ } }, []);
  const thunder = useCallback(() => amb.current?.thunder(), []);
  // The walk through the doorway: as the door leaves swing open the kitchen (already built) dissolves in over the street while its own camera pushes in, with a warm glow at the
  // midpoint, so what is seen through the door is the real kitchen and the street's plain room behind the doorway is never shown. If the kitchen is not ready yet (a slow phone),
  // the doorway light floods the screen instead and the kitchen comes out of it the moment it is ready.
  const progress = useCallback((p: number) => {
    if (p <= 0) return;
    setMountKitchen(true);
    const layer = kitchenLayer.current, cover = fade.current;
    if (kitchenReadyRef.current) {
      if (!revealedRef.current && p > 0.03) { revealedRef.current = true; setRevealed(true); }
      if (layer) layer.style.opacity = String(p);
      if (cover) { cover.style.transition = "none"; cover.style.opacity = String(0.4 * Math.sin(Math.PI * p)); }
    } else if (cover) { cover.style.transition = "none"; cover.style.opacity = String(p); }
  }, []);
  const onReady = useCallback(() => { kitchenReadyRef.current = true; setKitchenReady(true); }, []);
  useEffect(() => { kitchenReadyRef.current = kitchenReady; }, [kitchenReady]); // (a kitchen let go of, or another one started, is not ready)
  // arrival at the end of the walk: the kitchen is the screen now (it has dissolved in already, or, when it was not ready in time, it goes under the doorway light that then fades
  // away); the street is let go of a moment later and the browser's Back button is made to mean "back to the street"
  useEffect(() => {
    if (!arrived || entering == null) return;
    if (kitchenFail) { router.push(streetEntryHref(shops[entering])); return; } // (no kitchen could be fetched: the old way, a page of its own)
    if (!kitchenReady) { const h = setTimeout(() => router.push(streetEntryHref(shops[entering])), 15000); return () => clearTimeout(h); } // (a kitchen that never gets ready: the page of its own)
    revealedRef.current = true; setRevealed(true);
    if (kitchenLayer.current) { kitchenLayer.current.style.opacity = "1"; kitchenLayer.current.style.pointerEvents = "auto"; } // (until now the street underneath stays the thing that answers the pointer)
    if (fade.current) { fade.current.style.transition = "opacity .9s ease-out"; fade.current.style.opacity = "0"; }
    if (!pushed.current) { try { window.history.pushState({ sapKitchen: true }, ""); pushed.current = true; } catch { /* no history: Back just leaves */ } }
    const h = setTimeout(() => setStreetGone(true), 1100);
    return () => clearTimeout(h);
  }, [arrived, kitchenReady, kitchenFail, entering, router, shops]);
  // Back (the browser's or the kitchen's own arrow) returns to the street where it was left
  const backToStreet = useCallback(() => { if (pushed.current) window.history.back(); else resetKitchen(); }, [resetKitchen]);
  useEffect(() => {
    if (!revealed) return;
    const pop = () => { pushed.current = false; setReady(false); resetKitchen(); };
    window.addEventListener("popstate", pop); return () => window.removeEventListener("popstate", pop);
  }, [revealed, resetKitchen]);
  // the street comes back where it was left (scroll position, the shop in view)
  useEffect(() => { if (streetGone || mode !== "3d") return; const el = scroller.current; if (el) requestAnimationFrame(() => { el.scrollTop = api.progress.current * Math.max(1, el.scrollHeight - el.clientHeight); }); }, [streetGone, mode, api]);
  // (plain values, so that a refresh of the page's data, which hands over a new list of shops, does not make the kitchen that was built for this door be let go and built again)
  const nearId = near != null ? shops[near]?.outletId : undefined, nearWalk = near != null && !!shops[near]?.canWalk;
  // ahead of time: the kitchen of the restaurant in view (its data and pictures), the code of the kitchen once the street is drawn and the machine is idle, and, on a machine that can
  // afford it, the kitchen itself, built (and then resting) under the street once the visitor has been looking at one door for a moment, so that walking in has nothing left to build
  useEffect(() => {
    if (mode !== "3d" || !ready || streetGone) return;
    if (!nearId || !nearWalk) return;
    loadWalk(nearId).then((d) => { if (d) for (const dish of d.theme.dishes) { const im = new Image(); im.decoding = "async"; im.src = dish.plate; } }); // (its plates are then already in the browser)
    void import("../CustomerWalk"); void import("./../walk/scene/KitchenScene"); // (the kitchen's code starts arriving the moment the street is drawn)
    if (quality !== "high" || reduce || entering != null) return;
    // the first kitchen is built almost at once (a moment after the street opens, when nobody has started to use it yet); after that, once the visitor has stopped at a door
    const dwell = firstKitchen.current ? 500 : 1000;
    const h = setTimeout(() => { loadWalk(nearId).then((d) => { if (d && enteringRef.current == null) { firstKitchen.current = false; setKitchenReady(false); setKitchen(d); setMountKitchen(true); } }); }, dwell);
    return () => {
      clearTimeout(h);
      // the visitor has walked on (not into a door): the kitchen built for the last door is let go
      if (enteringRef.current == null) { setKitchen(null); setMountKitchen(false); setKitchenReady(false); }
    };
  }, [mode, ready, nearId, nearWalk, loadWalk, streetGone, quality, reduce, entering]);
  // the sound of the weather, only after the sound button has been tapped
  useEffect(() => { if (!(mode === "3d" && sound)) { amb.current?.stop(); amb.current = null; return; } amb.current = amb.current ?? makeAmbience(); amb.current.start(look.rain); return () => undefined; }, [mode, sound, look.rain]);
  useEffect(() => () => { amb.current?.stop(); amb.current = null; }, []);
  const toggleSound = () => setSound((v) => !v); // (sound can only start from a tap, so it is never remembered as already on)
  const jump = (i: number) => {
    const el = scroller.current; if (!el) return;
    el.scrollTo({ top: progressFor(i, PLOTS) * Math.max(1, el.scrollHeight - el.clientHeight), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // ---- looking around: drag with a mouse (any direction) or a finger (sideways: up and down is the walk), the look pad's arrows, or the arrow keys (Shift for up and down)
  const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));
  const drag = useRef<{ x: number; y: number; lx: number; ly: number; touch: boolean } | null>(null);
  const dragged = useRef(false); // a drag (to look around) that ends over a shop must not walk into it
  const onDown = (e: React.PointerEvent) => { dragged.current = false; if (entering != null) return; const l = api.look.current; drag.current = { x: e.clientX, y: e.clientY, lx: l.x, ly: l.y, touch: e.pointerType === "touch" }; l.hold = true; l.t = performance.now(); };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return; const l = api.look.current, dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragged.current = true;
    l.x = clamp(d.lx + (dx / window.innerWidth) * 2.6, LOOK_YAW); if (!d.touch) l.y = clamp(d.ly + (dy / window.innerHeight) * 1.5, LOOK_PITCH); l.t = performance.now();
  };
  const onUp = () => { drag.current = null; api.look.current.hold = false; api.look.current.t = performance.now(); };
  const pad = useRef<{ x: number; y: number } | null>(null); // the look pad's arrow being held
  useEffect(() => {
    if (mode !== "3d") return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; const h = pad.current, l = api.look.current; if (!h) return;
      l.x = clamp(l.x + h.x * dt * 1.5, LOOK_YAW); l.y = clamp(l.y + h.y * dt * 1.1, LOOK_PITCH); l.hold = true; l.t = now;
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [mode, api]);
  const onKey = (e: React.KeyboardEvent) => {
    const l = api.look.current; let hit = true;
    if (e.key === "ArrowLeft") l.x = clamp(l.x + 0.25, LOOK_YAW); else if (e.key === "ArrowRight") l.x = clamp(l.x - 0.25, LOOK_YAW);
    else if (e.shiftKey && e.key === "ArrowUp") l.y = clamp(l.y + 0.15, LOOK_PITCH); else if (e.shiftKey && e.key === "ArrowDown") l.y = clamp(l.y - 0.15, LOOK_PITCH); else hit = false;
    if (hit) { e.preventDefault(); l.t = performance.now(); }
  };
  const recentre = () => { api.look.current = { x: 0, y: 0, hold: false, t: 0 }; };
  const hrefFor = (extra: { weather?: string; q?: string }) => { const u = new URLSearchParams(); const nq = extra.q ?? q; if (nq) u.set("q", nq); const w = extra.weather ?? demoSel; if (w) u.set("weather", w); const s = u.toString(); return `/c/street${s ? `?${s}` : ""}`; };
  const submit = (e: React.FormEvent) => { e.preventDefault(); router.push(hrefFor({ q: text.trim() })); };

  busyRef.current = (mountKitchen && !kitchenReady) || entering != null || revealed;
  const embed = useMemo(() => ({ reveal: revealed, onReady, onBack: backToStreet }), [revealed, onReady, backToStreet]);
  const SkyI = SKY_ICON[weather.sky], LightI = LIGHT_ICON[weather.light];
  const skyText = weather.source === "clock" ? t(`cx.st.light.${weather.light}`) : `${t(`cx.st.light.${weather.light}`)} · ${t(`cx.st.sky.${weather.sky}`)}`;
  const chip = (
    <span role="img" aria-label={t("cx.st.weatherAria", { what: skyText })} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-ink shadow-sm ring-1 ring-line">
      {weather.source === "clock" ? <LightI size={14} aria-hidden="true" /> : <SkyI size={14} aria-hidden="true" />}
      <span aria-hidden="true">{skyText}{weather.tempC !== undefined ? ` · ${fmt.number(weather.tempC)}°C` : ""}</span>
    </span>
  );
  const nearShop: StreetShop | null = near != null ? shops[near] ?? null : null;
  const title = q ? t("cx.st.titleQ", { q }) : t("cx.st.title");
  const searchForm = (cls: string, id: string) => (
    <form role="search" onSubmit={submit} className={cls}>
      <label htmlFor={id} className="sr-only">{t("cx.st.searchLabel")}</label>
      <input id={id} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("cx.st.searchPlaceholder")} enterKeyHint="search" autoComplete="off" maxLength={80}
        className="min-h-[44px] min-w-0 flex-1 rounded-full border-2 border-line bg-white px-4 text-sm text-ink focus:border-tomato" />
      <button type="submit" aria-label={t("cx.st.search")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-tomato text-white"><Search size={18} aria-hidden="true" /></button>
    </form>
  );

  return (
    <>
      <div ref={page} className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
            {chip}
          </div>
          <p className="text-sm text-muted">{q ? t("cx.st.subQ", { q }) : t("cx.st.sub")}</p>
          {failed && <p role="status" className="rounded-xl bg-sand p-3 text-sm font-semibold text-burgundy">{t("cx.st.sceneFailed")}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {searchForm("flex min-w-0 flex-1 basis-64 items-center gap-2 sm:max-w-md", "street-q")}
            {q && <Link href={hrefFor({ q: "" })} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-line bg-white px-3.5 text-sm font-bold text-ink"><X size={14} aria-hidden="true" />{t("cx.st.clear")}</Link>}
            {can3d && <button ref={walkBtn} type="button" onClick={() => choose("3d")} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-extrabold text-white"><Footprints size={16} aria-hidden="true" />{t("cx.st.walk3d")}</button>}
          </div>
          {demo && (
            <div role="group" aria-label={t("cx.st.demo")} className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-muted">{t("cx.st.demo")}</span>
              {DEMOS.map((d) => <Link key={d.id || "live"} href={hrefFor({ weather: d.id })} replace scroll={false} aria-current={demoSel === d.id ? "true" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full border-2 px-3.5 font-bold ${demoSel === d.id ? "border-tomato bg-tomato text-white" : "border-line bg-white text-ink"}`}>{t(d.key)}</Link>)}
            </div>
          )}
        </header>

        {shops.length > 0 ? <StreetLane shops={shops} weather={weather} /> : (
          <div className="rounded-3xl border border-line bg-white p-5 text-sm text-ink">
            <p className="font-extrabold">{q ? t("cx.st.noneQ", { q }) : t("cx.st.none")}</p>
            <p className="mt-1 text-muted">{q ? (others.length ? t("cx.st.noneQOthers") : t("cx.st.noneQBody")) : t("cx.st.noneBody")}</p>
          </div>
        )}

        <section aria-labelledby="street-list-h" className="rounded-3xl border border-line bg-white p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2"><h2 id="street-list-h" className="flex items-center gap-2 text-base font-extrabold text-ink"><List size={18} aria-hidden="true" />{t("cx.st.listTitle")}</h2><span className="text-xs font-bold text-muted">{t(shops.length === 1 ? "cx.st.shops1" : "cx.st.shops", { n: shops.length })}</span></div>
          {shops.length > 0 && (
            <ul className="mt-2 divide-y divide-line">
              {shops.map((s) => (
                <li key={s.themeId}>
                  <Link href={shopHref(s)} className="flex min-h-[56px] items-center gap-3 py-2">
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-base font-extrabold" style={{ background: s.brand, color: s.ink }}>{s.name.charAt(0)}</span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-sm text-ink">{s.name}</b>
                      <span className="block truncate text-xs text-muted">{s.live > 0 ? `${t(s.live === 1 ? "cx.nDishes1" : "cx.nDishes", { n: s.live })} · ${t("cx.upTo", { pct: s.bestDiscount })}` : t("cx.st.closed")}</span>
                    </span>
                    <span className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-3 text-xs font-extrabold" style={{ background: s.brand, color: s.ink }}><DoorOpen size={14} aria-hidden="true" />{t(s.canWalk ? "cx.st.enter" : "cx.st.menu")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {q && others.length > 0 && (
          <section aria-labelledby="street-others-h" className="flex flex-col gap-3">
            <div><h2 id="street-others-h" className="text-lg font-extrabold text-ink">{t("cx.st.others", { q })}</h2><p className="text-xs text-muted">{t("cx.st.othersNote")}</p></div>
            <ul className="flex flex-col gap-4">{others.map((g) => <li key={g.key}><RestaurantCard g={g} /></li>)}</ul>
          </section>
        )}
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
          {q && <Link href={`/c?q=${encodeURIComponent(q)}`} className="inline-flex min-h-[44px] items-center text-tomato underline underline-offset-2">{t("cx.st.seeAll", { q })}</Link>}
          <Link href="/c" className="inline-flex min-h-[44px] items-center text-tomato underline underline-offset-2">{t("cx.st.explore")}</Link>
        </p>
      </div>

      {mode === "3d" && shops.length > 0 && (
        <div ref={root} data-testid="street-3d" className="fixed inset-0 z-[60] overflow-hidden" style={{ background: look.sky[1] }} data-sky={weather.sky} data-light={weather.light}>
          {!streetGone && (
            <SceneBoundary onError={() => { setFailed(true); setMode("lane"); }}>
              <StreetScene3D shops={shops} look={look} api={api} eventSource={scroller} quality={quality} reduce={reduce} soon={t("cx.st.soon")} entering={entering} onEnter={(i) => { if (!dragged.current) start(i); }} onNearest={setNear} onReady={ready3d} onEnterProgress={progress} onEntered={entered} onThunder={thunder} onLoadProgress={setLoaded} onSlow={slow} />
            </SceneBoundary>
          )}
          {/* the restaurant's kitchen, built here under the street while the customer walks up to its door and revealed through the doorway light */}
          <div ref={kitchenLayer} className="absolute inset-0 z-[36]" style={{ opacity: 0, pointerEvents: "none" }}>
            {kitchen && mountKitchen && <CustomerWalk key={kitchen.restaurant.outletId} theme={kitchen.theme} dishes={kitchen.dishes} extras={kitchen.extras} reserve={kitchen.reserve} restaurant={kitchen.restaurant} embed={embed} />}
          </div>
          <div ref={fade} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[37] bg-[#fff3d6]" style={{ opacity: 0 }} />
          {/* the scroll track: scroll or swipe anywhere to walk down the street */}
          <div ref={scroller} role="region" tabIndex={0} aria-label={t("cx.st.threeAria")} className="absolute inset-0 z-10 overflow-y-auto" style={{ touchAction: "pan-y", overscrollBehavior: "contain" }}
            onScroll={(e) => { const el = e.currentTarget; api.progress.current = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight); }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}>
            <div style={{ height: `${100 + PLOTS * 70}%` }} />
          </div>
          {look.glow < 0.4 ? null : <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]" style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(10,6,24,.5))" }} />}
          {!ready && !streetGone && (
            <div role="status" className="pointer-events-none absolute inset-0 z-[5] grid place-items-center px-6">
              <div className="w-full max-w-xs text-center text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,.55)" }}>
                <p className="text-base font-extrabold">{t("cx.st.opening")}</p>
                <p className="mt-1 text-xs font-semibold text-white/85">{t("cx.st.openingNote")}</p>
                <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(loaded)} aria-label={t("cx.st.opening")} className="mt-3 h-2 overflow-hidden rounded-full bg-black/35">
                  <div className="h-full rounded-full bg-white/90 transition-[width] duration-300" style={{ width: `${Math.max(6, Math.round(loaded))}%` }} />
                </div>
              </div>
            </div>
          )}

          <header inert={revealed} className={`pointer-events-none absolute inset-x-0 top-0 z-40 flex flex-wrap items-center gap-2 p-2.5 transition-opacity duration-300 sm:p-3 ${revealed ? "opacity-0" : ""}`}>
            <button type="button" onClick={() => choose("lane")} aria-label={t("cx.st.lane")} className="pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-extrabold text-ink shadow-lg"><ChevronLeft size={18} aria-hidden="true" /><span>{t("cx.st.lane")}</span></button>
            <b className="hidden px-1 text-xl text-white sm:block" style={{ textShadow: "0 2px 10px #000" }}>{title}</b>
            <span className="pointer-events-auto">{chip}</span>
            <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={t(sound ? "cx.st.soundOff" : "cx.st.soundOn")} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-lg">{sound ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}</button>
            <div className="pointer-events-auto ml-auto hidden w-72 sm:block">{searchForm("flex items-center gap-2", "street-q3")}</div>
          </header>

          {/* the look pad: hold an arrow to turn the head up, down, left or right (dragging the street does the same) */}
          <LookPad testId="street-look" hidden={entering != null} onHold={(x, y) => { pad.current = { x, y }; }} onRelease={() => { pad.current = null; api.look.current.hold = false; api.look.current.t = performance.now(); }}
            onNudge={(x, y) => { const l = api.look.current; l.x = clamp(l.x + x * 0.3, LOOK_YAW); l.y = clamp(l.y + y * 0.2, LOOK_PITCH); l.t = performance.now(); }} onCentre={recentre}
            className="absolute bottom-40 right-2 z-30 sm:bottom-auto sm:right-4 sm:top-1/2 sm:-translate-y-1/2" />

          <div inert={entering != null} className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-300 ${entering != null ? "opacity-0" : ""}`}>
            {nearShop ? (
              <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-xl backdrop-blur">
                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-extrabold" style={{ background: nearShop.brand, color: nearShop.ink }}>{nearShop.name.charAt(0)}</span>
                <span className="min-w-0 flex-1" aria-live="polite">
                  <b className="block truncate text-sm text-ink">{nearShop.name}</b>
                  <span className="block truncate text-xs text-muted">{nearShop.live > 0 ? `${t(nearShop.live === 1 ? "cx.nDishes1" : "cx.nDishes", { n: nearShop.live })} · ${t("cx.upTo", { pct: nearShop.bestDiscount })}` : t("cx.st.closed")}</span>
                </span>
                <button type="button" onClick={() => near != null && start(near)} disabled={entering != null} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold" style={{ background: nearShop.brand, color: nearShop.ink }}><DoorOpen size={16} aria-hidden="true" />{t(nearShop.canWalk ? "cx.st.enter" : "cx.st.menu")}</button>
              </div>
            ) : <p className="rounded-full bg-black/45 px-3 py-1 text-xs font-bold text-white">{t("cx.st.hint")}</p>}
            {shops.length > 1 && (
              <nav aria-label={t("cx.st.jump")} className="pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto pb-0.5">
                {shops.map((s, i) => (
                  <button key={s.themeId} type="button" onClick={() => jump(i)} aria-current={near === i ? "true" : undefined}
                    className={`inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border-2 px-3.5 text-xs font-extrabold ${near === i ? "border-white bg-white text-ink" : "border-white/40 bg-black/45 text-white"}`}>{s.name}</button>
                ))}
              </nav>
            )}
          </div>
        </div>
      )}
    </>
  );
}
