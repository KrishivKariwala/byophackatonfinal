"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Clock, Mic, Search, Store, UtensilsCrossed, X, Flame } from "lucide-react";
import { useT } from "@/components/I18n";
import { api } from "@/components/client";
import type { Suggestions } from "@/lib/consumer/explore";

const RECENT = "sap-recent-searches";
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(RECENT) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : []; } catch { return []; } };
const write = (v: string[]) => { try { localStorage.setItem(RECENT, JSON.stringify(v.slice(0, 6))); } catch { /* private mode: recents just are not kept */ } };
export const rememberSearch = (q: string) => { const s = q.trim(); if (s.length >= 2) write([s, ...read().filter((x) => x.toLowerCase() !== s.toLowerCase())]); };

/** the part of the browser's speech recognition we use (Chrome, Edge and Safari have it under one name or the other) */
interface Recognition { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
const speechCtor = (): (new () => Recognition) | null => { const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }; return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null; };

interface Opt { id: string; label: string; sub?: string; icon: "recent" | "dish" | "cuisine" | "place" | "fire"; q: string }

/**
 * The search field: a combobox with recent searches and what is on offer now. Typing searches live (after a short pause); picking a suggestion searches for it.
 * Works with the keyboard (arrows, Enter, Escape) and announces how many suggestions there are.
 */
export function SearchBox({ value, onChange, onCommit, qs }: { value: string; onChange: (v: string) => void; onCommit: (v: string) => void; qs: string }) {
  const { t } = useT();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [sugg, setSugg] = useState<Suggestions | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  // voice search (English first; Hindi and Kannada later): only where the browser can listen
  const [voice, setVoice] = useState<"off" | "idle" | "listening">("off");
  const [voiceMsg, setVoiceMsg] = useState("");
  const rec = useRef<Recognition | null>(null);
  useEffect(() => { setVoice(speechCtor() ? "idle" : "off"); return () => rec.current?.abort(); }, []);
  const listen = () => {
    if (voice === "listening") { rec.current?.stop(); return; }
    const C = speechCtor(); if (!C) return;
    const r = new C(); r.lang = "en-IN"; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => { const text = (e.results[0]?.[0]?.transcript ?? "").replace(/[.?!]+$/, "").trim().slice(0, 80); if (text) { onChange(text); onCommit(text); rememberSearch(text); setOpen(false); } else setVoiceMsg(t("cx.voice.none")); };
    r.onerror = (e) => setVoiceMsg(e.error === "not-allowed" || e.error === "service-not-allowed" ? t("cx.voice.denied") : e.error === "no-speech" ? t("cx.voice.none") : t("cx.voice.failed"));
    r.onend = () => setVoice("idle");
    rec.current = r; setVoiceMsg(""); setVoice("listening");
    try { r.start(); } catch { setVoice("idle"); setVoiceMsg(t("cx.voice.failed")); }
  };

  useEffect(() => { if (open) setRecent(read()); }, [open]);
  useEffect(() => {
    if (!open) return;
    const h = setTimeout(async () => {
      const mine = ++seq.current; // a slow older reply must not overwrite a newer one
      try { const r = await api<Suggestions>(`/api/customer/suggest?${qs}&s=${encodeURIComponent(value.trim())}`, undefined, "GET"); if (mine === seq.current) setSugg(r); } catch { if (mine === seq.current) setSugg(null); }
    }, 160);
    return () => clearTimeout(h);
  }, [open, value, qs]);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const opts: Opt[] = [];
  if (!value.trim()) for (const r of recent) opts.push({ id: `r-${r}`, label: r, icon: "recent", q: r });
  if (sugg) {
    for (const d of sugg.dishTypes) opts.push({ id: `d-${d.id}`, label: t(`cx.dish.${d.id}`), sub: t(d.count === 1 ? "cx.nDishes1" : "cx.nDishes", { n: d.count }), icon: value.trim() ? "dish" : "fire", q: t(`cx.dish.${d.id}`) });
    for (const c of sugg.cuisines) opts.push({ id: `c-${c.id}`, label: t(`cx.cuisine.${c.id}`), sub: t(c.count === 1 ? "cx.nDishes1" : "cx.nDishes", { n: c.count }), icon: "cuisine", q: t(`cx.cuisine.${c.id}`) });
    for (const r of sugg.restaurants) opts.push({ id: `p-${r.name}`, label: r.name.replace(/\s*\(Demo\)\s*$/, ""), sub: t(r.count === 1 ? "cx.nDishes1" : "cx.nDishes", { n: r.count }), icon: "place", q: r.name.replace(/\s*\(Demo\)\s*$/, "") });
    for (const d of sugg.dishes) opts.push({ id: `x-${d}`, label: d, icon: "dish", q: d });
  }
  const pick = (o: Opt) => { onChange(o.q); onCommit(o.q); rememberSearch(o.q); setOpen(false); setActive(-1); };
  const head = !value.trim() ? (recent.length ? t("cx.recent") : t("cx.popular")) : t("cx.suggested");
  const Icon = { recent: Clock, dish: UtensilsCrossed, cuisine: UtensilsCrossed, place: Store, fire: Flame } as const;

  return (
    <div ref={box} className="relative">
      <form role="search" onSubmit={(e) => { e.preventDefault(); onCommit(value); rememberSearch(value); setOpen(false); input.current?.blur(); }}>
        <label htmlFor={`${id}-in`} className="sr-only">{t("cx.searchLabel")}</label>
        <div className="relative">
          <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input ref={input} id={`${id}-in`} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
            role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
            value={value} maxLength={80} placeholder={t("cx.searchPlaceholder")}
            onChange={(e) => { onChange(e.target.value); setActive(-1); setOpen(true); }} onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") { setOpen(false); setActive(-1); }
              else if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(opts.length - 1, a + 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
              else if (e.key === "Enter" && active >= 0 && opts[active]) { e.preventDefault(); pick(opts[active]); }
            }}
            className={`h-12 w-full rounded-2xl border-2 border-line bg-white pl-11 ${voice !== "off" && value ? "pr-24" : "pr-12"} text-base text-ink shadow-sm placeholder:text-muted focus:border-tomato focus:outline-none [&::-webkit-search-cancel-button]:hidden`} />
          {value && <button type="button" aria-label={t("cx.clearSearch")} onClick={() => { onChange(""); onCommit(""); input.current?.focus(); }} className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sand"><X size={18} aria-hidden="true" /></button>}
          {voice !== "off" && (
            <button type="button" onClick={listen} aria-pressed={voice === "listening"} aria-label={voice === "listening" ? t("cx.voice.stop") : t("cx.voice.start")}
              className={`absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full ${value ? "right-12" : "right-1"} ${voice === "listening" ? "bg-tomato text-white" : "text-muted hover:bg-sand"}`}><Mic size={18} aria-hidden="true" /></button>
          )}
        </div>
      </form>
      <p role="status" className={voice === "listening" || voiceMsg ? "mt-1 text-xs font-semibold text-burgundy" : "sr-only"}>{voice === "listening" ? t("cx.voice.listening") : voiceMsg}</p>
      {open && opts.length > 0 && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          <p className="px-4 pb-1 pt-3 text-xs font-bold text-muted" aria-live="polite">{head} <span className="sr-only">· {t("cx.nSuggestions", { n: opts.length })}</span></p>
          <ul id={`${id}-list`} role="listbox" aria-label={head} className="max-h-[50dvh] overflow-y-auto pb-2">
            {opts.map((o, i) => {
              const I = Icon[o.icon];
              return (
                <li key={o.id} id={`${id}-o${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}
                  className={`flex min-h-[48px] w-full cursor-pointer items-center gap-3 px-4 text-left text-sm ${i === active ? "bg-cream" : "hover:bg-cream"}`}>
                  <I size={16} aria-hidden="true" className="shrink-0 text-muted" /><span className="min-w-0 flex-1 truncate font-bold text-ink">{o.label}</span>{o.sub && <span className="shrink-0 text-xs text-muted">{o.sub}</span>}
                </li>
              );
            })}
          </ul>
          {!value.trim() && recent.length > 0 && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { write([]); setRecent([]); }} className="min-h-[44px] w-full border-t border-line px-4 text-left text-xs font-bold text-tomato">{t("cx.clearRecent")}</button>}
        </div>
      )}
    </div>
  );
}
