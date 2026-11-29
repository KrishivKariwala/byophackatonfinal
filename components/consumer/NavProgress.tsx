"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/components/I18n";

/**
 * Answers a tap at once. Every customer screen is built fresh on the server for each visit (a few hundred milliseconds, more after the site has been idle), and until it arrives
 * the old screen just sits there, which feels like the app has frozen. From the moment a link to another screen is pressed, a thin bar runs across the top and the old screen
 * dims a little; both go away when the new screen arrives. (A loading skeleton page would do the same job but makes the server answer 200 for pages that do not exist, so this
 * is done in the browser, and the server's answers stay exactly what they were.)
 */
export function NavProgress() {
  const { t } = useT();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      let url: URL; try { url = new URL(a.href, location.href); } catch { return; }
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search) || url.hash && url.pathname === location.pathname) return;
      setBusy(true);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  useEffect(() => { setBusy(false); }, [path]);              // the new screen has arrived
  useEffect(() => {                                           // (never stuck: a link that opens something else, or a failed load)
    if (!busy) { document.documentElement.removeAttribute("data-nav-busy"); return; }
    document.documentElement.setAttribute("data-nav-busy", "");
    const h = setTimeout(() => setBusy(false), 8000);
    return () => { clearTimeout(h); document.documentElement.removeAttribute("data-nav-busy"); };
  }, [busy]);
  if (!busy) return null;
  return <div role="progressbar" aria-label={t("cx.loadingPage")} className="nav-progress pointer-events-none fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden"><div className="nav-progress-bar h-full w-2/5 bg-tomato" /></div>;
}
