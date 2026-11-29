"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, DoorOpen } from "lucide-react";
import { useT } from "@/components/I18n";
import type { StreetShop } from "@/lib/consumer/street";
import type { Weather } from "@/lib/consumer/weather";
import { streetLook } from "./look";

/** from the street in 3D: the door has just been walked through, so the walk starts inside */
export const streetEntryHref = (s: StreetShop) => (s.canWalk ? `/c/restaurant/${s.outletId}/walk?from=street` : `/c/restaurant/${s.outletId}`);
export const shopHref = (s: StreetShop) => (s.canWalk ? `/c/restaurant/${s.outletId}/walk?door=1` : `/c/restaurant/${s.outletId}`);

/**
 * The street as a swipe: shopfronts side by side under the sky of the moment (day, dusk, night; clear, cloudy, rain), drawn with plain CSS so it is light on any
 * phone. Swipe along it; tap a door to go in. The nearest layers move a little faster than the far ones as you swipe.
 */
export function StreetLane({ shops, weather }: { shops: StreetShop[]; weather: Weather }) {
  const { t, fmt } = useT();
  const look = streetLook(weather.sky, weather.light);
  const scroller = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const [reduce, setReduce] = useState(false); // read after mount, so the server and the first client render agree
  useEffect(() => setReduce(!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches), []);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (far.current) far.current.style.transform = `translate3d(${(-el.scrollLeft * 0.35).toFixed(1)}px,0,0)`; }); };
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  const nudge = (dir: number) => scroller.current?.scrollBy({ left: dir * Math.min(360, (scroller.current?.clientWidth ?? 360) * 0.8), behavior: reduce ? "auto" : "smooth" });
  const lit = look.glow > 0.5;

  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-line" style={{ background: `linear-gradient(180deg, ${look.sky[0]} 0%, ${look.sky[1]} 62%)` }} data-sky={weather.sky} data-light={weather.light}>
      {look.stars && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-80" style={{ backgroundImage: "radial-gradient(1.4px 1.4px at 12% 20%, #fff, transparent), radial-gradient(1.2px 1.2px at 38% 40%, #fff, transparent), radial-gradient(1.6px 1.6px at 61% 14%, #fff, transparent), radial-gradient(1.2px 1.2px at 83% 34%, #fff, transparent), radial-gradient(1px 1px at 74% 58%, #fff, transparent), radial-gradient(1.2px 1.2px at 24% 62%, #fff, transparent)" }} />}
      {/* far buildings, moving slower than the shops */}
      <div ref={far} aria-hidden="true" className="pointer-events-none absolute bottom-16 left-0 flex h-40 w-[240%] items-end gap-3 opacity-60 will-change-transform">
        {Array.from({ length: 24 }, (_, i) => <span key={i} className="block shrink-0 rounded-t-md" style={{ width: 54 + ((i * 37) % 46), height: 62 + ((i * 53) % 78), background: `color-mix(in srgb, ${look.fog} 55%, #2a1f3a)` }} />)}
      </div>
      {/* string lights over the street */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1 h-10 w-full" preserveAspectRatio="none" viewBox="0 0 400 40">
        <path d="M0 6 Q50 36 100 6 T200 6 T300 6 T400 6" fill="none" stroke="#2a1b12" strokeOpacity=".55" strokeWidth="1" />
        {Array.from({ length: 33 }, (_, i) => { const x = i * 12.5; return <circle key={i} cx={x} cy={+(Math.abs(Math.sin((x / 100) * Math.PI)) * 15 + 6).toFixed(2)} r={1.9} fill={i % 3 === 0 ? "#ffd27a" : i % 3 === 1 ? "#ffb25c" : "#fff0b0"} opacity={0.35 + look.glow * 0.65} />; })}
      </svg>
      {look.rain > 0 && !reduce && <div aria-hidden="true" className="street-rain pointer-events-none absolute inset-0 z-[3]" data-rain={look.rain} />}

      <div ref={scroller} role="region" tabIndex={0} aria-label={t("cx.st.laneAria")} className="relative z-[2] flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-16 pt-12 sm:gap-8 sm:px-10" style={{ scrollbarWidth: "none" }}>
        {shops.map((s) => (
          <article key={s.themeId} className="relative w-[78vw] max-w-[380px] shrink-0 snap-center sm:w-[340px]" aria-label={s.name}>
            <Link href={shopHref(s)} aria-label={t("cx.st.enterShop", { name: s.name })} className="relative block">
              {/* the warm room behind the doorway */}
              <span aria-hidden="true" className="absolute inset-x-[14%] bottom-0 top-[26%] rounded-t-2xl" style={{ background: `radial-gradient(ellipse at 50% 70%, rgba(255,196,110,${0.5 + look.glow * 0.5}), rgba(120,60,20,.9) 75%)` }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.facade} alt="" loading="lazy" decoding="async" width={s.facadeW} height={s.facadeH} className="relative block h-auto w-full" style={{ filter: `brightness(${(0.45 + look.bright * 0.55).toFixed(2)}) saturate(${look.rain ? 0.85 : 1})` }} />
              {lit && <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] -bottom-1 h-6 rounded-full blur-xl" style={{ background: `rgba(255,190,100,${look.glow * 0.55})` }} />}
            </Link>
            <div className="mt-2 rounded-2xl bg-white/95 p-3 shadow-md backdrop-blur">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><h3 className="truncate text-base font-extrabold text-ink">{s.name}</h3>
                  <p className="text-xs font-semibold text-muted">{s.live > 0 ? `${t(s.live === 1 ? "cx.nDishes1" : "cx.nDishes", { n: s.live })} · ${t("cx.upTo", { pct: s.bestDiscount })}` : t("cx.st.closed")}</p></div>
                <Link href={shopHref(s)} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold" style={{ background: s.brand, color: s.ink }}><DoorOpen size={16} aria-hidden="true" />{t("cx.st.enter")}</Link>
              </div>
              {s.matching.length > 0 && <p className="mt-1 truncate text-xs text-muted">{s.matching.join(" · ")}</p>}
            </div>
          </article>
        ))}
      </div>
      {/* the pavement */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16" style={{ background: `linear-gradient(180deg, ${look.ground}, color-mix(in srgb, ${look.ground} 70%, #000))` }}>
        {look.wet && <span className="absolute inset-x-0 top-0 h-6 opacity-50" style={{ background: "linear-gradient(180deg, rgba(255,255,255,.35), transparent)" }} />}
      </div>
      {shops.length > 1 && (
        <>
          <button type="button" onClick={() => nudge(-1)} aria-label={t("cx.st.prev")} className="absolute left-2 top-1/2 z-[4] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md sm:grid"><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" onClick={() => nudge(1)} aria-label={t("cx.st.next")} className="absolute right-2 top-1/2 z-[4] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md sm:grid"><ChevronRight size={20} aria-hidden="true" /></button>
        </>
      )}
      <p className="sr-only">{fmt.number(shops.length)}</p>
    </div>
  );
}
