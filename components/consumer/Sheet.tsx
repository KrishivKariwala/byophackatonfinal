"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useT } from "@/components/I18n";

/**
 * A dialog that rises from the bottom on a phone and slides in from the right on a laptop. Escape, the scrim and the close button dismiss it, focus moves in and
 * returns to the button that opened it, Tab stays inside, and the page behind is inert and does not scroll.
 */
export function Sheet({ open, onClose, title, children, footer, labelledBy, layer = "z-50" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; labelledBy: string; /** the stacking class (a full-screen scene underneath needs a higher one) */ layer?: string }) {
  const { t } = useT();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []); // in a portal on <body>, so the page behind can be made inert without making the dialog inert too
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const page = document.getElementById("c-page");
    page?.setAttribute("inert", "");
    document.documentElement.setAttribute("data-sheet-open", ""); // (the preview-only "test version" label would sit on top of the sheet's buttons: it hides while a sheet is open)
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter((e) => e.offsetParent !== null);
    (focusables()[0] ?? panel.current)?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== "Tab") return;
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      page?.removeAttribute("inert");
      document.documentElement.removeAttribute("data-sheet-open");
      document.body.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]); // only when it opens or closes: a change of choices behind it re-renders the page, and must not take focus away from the control being used
  if (!open || !host) return null;
  return createPortal(
    <div className={`fixed inset-0 ${layer} flex items-end justify-center lg:items-stretch lg:justify-end`} role="presentation">
      <div className="absolute inset-0 bg-[#2a0a0a]/55" onClick={onClose} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
        className="sheet-in relative flex max-h-[90dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl outline-none lg:max-h-none lg:w-[440px] lg:rounded-none lg:rounded-l-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id={labelledBy} className="text-lg font-extrabold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("cx.close")} className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <div className="border-t border-line bg-white px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>,
    host,
  );
}
