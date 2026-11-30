"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { LiveEvent } from "@/lib/types";
import { useT } from "@/components/I18n";

type Listener = (e: LiveEvent) => void;
const Ctx = createContext<{ subscribe: (fn: Listener) => () => void; connected: boolean }>({ subscribe: () => () => {}, connected: false });

/**
 * One SSE connection per tab. Components subscribe for instant patches (e.g. stock counters);
 * the router is refreshed (debounced) so server-rendered views re-read committed state.
 */
export function LiveProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const listeners = useRef(new Set<Listener>());
  const [connected, setConnected] = useState(false);
  const everOpened = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout>;
    const close = () => { es?.close(); es = null; clearTimeout(retry); };
    const open = () => {
      if (es || document.hidden) return;
      es = new EventSource("/api/stream");
      // the connection is renewed every few minutes and may land on another server, which only hears changes from then on: a re-connection re-reads the page once, so nothing that happened in the gap is missed
      es.onopen = () => { setConnected(true); if (everOpened.current) router.refresh(); everOpened.current = true; };
      es.onmessage = (m) => {
        const e = JSON.parse(m.data) as LiveEvent;
        listeners.current.forEach((fn) => fn(e));
        // refetch what the page shows, but not more than about once a second, and never for a tab nobody is looking at
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => { if (!document.hidden) router.refresh(); }, 700);
      };
      es.onerror = () => {
        setConnected(false);
        close();
        retry = setTimeout(open, 3000);
      };
    };
    // a hidden tab holds no connection (a server is kept busy for each one); coming back opens it again and shows what changed meanwhile
    const visibility = () => { if (document.hidden) { close(); setConnected(false); } else { open(); router.refresh(); } };
    document.addEventListener("visibilitychange", visibility);
    open();
    return () => { document.removeEventListener("visibilitychange", visibility); close(); };
  }, [router]);

  const subscribe = useCallback((fn: Listener) => {
    listeners.current.add(fn);
    return () => { listeners.current.delete(fn); };
  }, []);

  return <Ctx.Provider value={{ subscribe, connected }}>{children}</Ctx.Provider>;
}

export const useLive = () => useContext(Ctx);

/** Live stock counter for one listing. Starts from server-rendered committed value. */
export function LiveCount({ listingId, initial, suffix }: { listingId: string; initial: number; suffix?: string }) {
  const { subscribe } = useLive();
  const { t } = useT();
  const [n, setN] = useState(initial);
  const [flash, setFlash] = useState(false);
  useEffect(() => setN(initial), [initial]);
  useEffect(
    () =>
      subscribe((e) => {
        if (e.type === "listing" && e.listingId === listingId) {
          setN(e.qtyAvailable);
          setFlash(true);
          setTimeout(() => setFlash(false), 800);
        }
      }),
    [listingId, subscribe],
  );
  return (
    <span data-testid={`count-${listingId}`} className={`chip transition ${n === 0 ? "bg-sand text-muted" : "bg-cream text-burgundy"} ${flash ? "ring-2 ring-tomato" : ""}`}>
      {n === 0 ? t("common.soldOut") : `${n} ${suffix ?? t("common.left")}`}
    </span>
  );
}

export function LiveDot() {
  const { connected } = useLive();
  const { t } = useT();
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted" aria-live="polite">
      <span className={`h-2 w-2 rounded-full ${connected ? "bg-veg" : "bg-line"}`} />
      {connected ? t("status.Live") : t("common.connecting")}
    </span>
  );
}
