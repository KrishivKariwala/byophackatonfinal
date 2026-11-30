"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const ITEMS = '[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]';
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * A small dropdown that follows the WAI-ARIA patterns, so it works from the keyboard and says what it is to a screen reader.
 *  kind "menu" (default): a list of commands. The button says `aria-haspopup="menu"` and `aria-expanded`; Enter, Space or ArrowDown opens it with the first item focused (ArrowUp: the last);
 *    ArrowDown / ArrowUp / Home / End move between items; Escape closes it and puts focus back on the button; Tab closes it and puts focus back on the button; choosing an item closes it.
 *  kind "panel": a pop-up with other content in it (notifications, the account card with its buttons). Same opening and closing, but Tab walks through the content like on any page,
 *    and the panel is a named dialog, not a menu.
 * Outside click also closes. `fixed` positions the panel against the viewport, so it is never clipped by a scrolling table or card around the button.
 */
export function Popover({ label, icon, children, align = "right", className = "", buttonClass = "", panelClass = "w-72", panelWidth = 288, fixed = false, visibleText, kind = "menu" }: {
  kind?: "menu" | "panel"; label: string; icon: React.ReactNode; children: (close: () => void) => React.ReactNode; align?: "left" | "right";
  className?: string; buttonClass?: string; panelClass?: string; panelWidth?: number; fixed?: boolean; visibleText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const how = useRef<"key" | "mouse">("mouse");
  const menu = kind === "menu";
  const items = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(menu ? ITEMS : FOCUSABLE) ?? []).filter((e) => !(e as HTMLButtonElement).disabled);
  const back = () => { btn.current?.focus(); };       // focus returns to the button the menu came from
  const shut = (refocus = true) => { setOpen(false); if (refocus) back(); };
  // when it opens, focus goes in: to the first item for a keyboard user, to the panel itself otherwise (so the arrow keys work straight away)
  useEffect(() => {
    if (!open) return;
    const list = items();
    if (how.current === "key" && list.length) list[lastFocus.current === "last" ? list.length - 1 : 0].focus();
    else panel.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const lastFocus = useRef<"first" | "last">("first");
  // a menu's items are its direct children for a screen reader: the lists the items are laid out in are layout only (role none), or "menu > list > listitem > menuitem" is not a valid menu
  useEffect(() => { if (open && menu) panel.current?.querySelectorAll("ul,ol,li").forEach((e) => e.setAttribute("role", "none")); });
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); shut(); } };
    const drift = () => setOpen(false); // a fixed panel would drift away from its button, so it closes on scroll or resize
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    if (fixed) { window.addEventListener("scroll", drift, true); window.addEventListener("resize", drift); }
    return () => {
      document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", drift, true); window.removeEventListener("resize", drift);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fixed]);
  // a fixed panel that would run off the bottom of the screen (a button low on a phone) opens ABOVE its button instead, or is pushed up to fit: scrolling closes it, so it must never need scrolling to be reached
  useLayoutEffect(() => {
    if (!open || !fixed || !pos || !panel.current || !btn.current) return;
    const h = panel.current.getBoundingClientRect().height, r = btn.current.getBoundingClientRect(), vh = window.innerHeight;
    if (pos.top + h <= vh - 8) return;
    const above = r.top - 6 - h;
    const top = above >= 8 ? above : Math.max(8, vh - 8 - h);
    if (Math.abs(top - pos.top) > 1) setPos({ ...pos, top });
  }, [open, fixed, pos]);
  const toggle = (e?: React.MouseEvent) => {
    how.current = e && e.detail === 0 ? "key" : "mouse"; lastFocus.current = "first"; // a click made by Enter or Space has detail 0
    if (!open && fixed && btn.current) {
      const r = btn.current.getBoundingClientRect();
      const w = Math.min(panelWidth, window.innerWidth - 16);
      const want = align === "right" ? r.right - w : r.left;
      setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(want, window.innerWidth - w - 8)) }); // always fully inside the window
    }
    setOpen(!open);
  };
  const onButtonKey = (e: React.KeyboardEvent) => {
    if (!menu || open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault(); how.current = "key"; lastFocus.current = e.key === "ArrowUp" ? "last" : "first";
    if (fixed && btn.current) { const r = btn.current.getBoundingClientRect(); const w = Math.min(panelWidth, window.innerWidth - 16); const want = align === "right" ? r.right - w : r.left; setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(want, window.innerWidth - w - 8)) }); }
    setOpen(true);
  };
  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && menu) { e.preventDefault(); shut(); return; }   // a menu is left with Tab: focus goes back to its button
    if (!menu) { if (e.key === "Tab") { const list = items(); const last = list[list.length - 1], first = list[0]; if (list.length && ((!e.shiftKey && document.activeElement === last) || (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)))) { e.preventDefault(); shut(); } } return; }
    const list = items(); if (!list.length) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => { e.preventDefault(); list[(i + list.length) % list.length].focus(); };
    if (e.key === "ArrowDown") go(at + 1); else if (e.key === "ArrowUp") go(at < 0 ? list.length - 1 : at - 1); else if (e.key === "Home") go(0); else if (e.key === "End") go(list.length - 1);
  };
  const place = fixed && pos ? { position: "fixed" as const, top: pos.top, left: pos.left } : undefined;
  return (
    <div ref={ref} className={`relative ${className}`}>
      <button ref={btn} type="button" aria-haspopup={menu ? "menu" : "dialog"} aria-expanded={open} aria-controls={open ? id : undefined} onKeyDown={onButtonKey} aria-label={visibleText && !label.toLowerCase().includes(visibleText.toLowerCase()) ? `${visibleText}, ${label}` : label} onClick={toggle}
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-burgundy transition hover:bg-cream ${open ? "bg-cream" : ""} ${buttonClass}`}>
        {icon}
      </button>
      {open && (
        <div ref={panel} id={id} role={menu ? "menu" : "dialog"} aria-label={label} tabIndex={-1} onKeyDown={onPanelKey} style={place} className={`outline-none ${fixed ? "" : `absolute top-12 ${align === "right" ? "right-0" : "left-0"}`} z-50 ${panelClass} max-w-[calc(100vw-1.5rem)] rounded-2xl border border-line bg-white p-2 shadow-xl`}>
          {children(() => shut())}
        </div>
      )}
    </div>
  );
}
