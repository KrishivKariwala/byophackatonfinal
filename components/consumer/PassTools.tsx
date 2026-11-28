"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarPlus, Download, Maximize2, X, MapPin } from "lucide-react";
import { useT } from "@/components/I18n";
import { distanceKm } from "@/lib/geo";
import { pickupIcs } from "@/lib/consumer/ics";

const NEAR_KM = 0.3;
const save = (name: string, blob: Blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/**
 * The pickup pass, made easier to use at the counter: a big full-screen pass that keeps the phone awake ("I'm here"), a calendar reminder whose alert shows on the lock
 * screen, a picture of the pass to keep on the phone (it works with no signal), and, when the phone has already allowed its location, a nudge when you are at the shop.
 */
export function PassTools({ refNo, code, shop, address, lat, lng, startMs, endMs, windowText, qr, open }: { refNo: string; code: string; shop: string; address: string; lat: number; lng: number; startMs: number; endMs: number; windowText: string; qr: string; /** the pickup window is open right now */ open: boolean }) {
  const { t } = useT();
  const [full, setFull] = useState(false);
  const [near, setNear] = useState(false);
  const [msg, setMsg] = useState("");
  const [host, setHost] = useState<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  useEffect(() => setHost(document.body), []);

  // near the shop (only if the phone has ALREADY allowed location: this never asks)
  useEffect(() => {
    if (!open || !("geolocation" in navigator) || !navigator.permissions?.query) return;
    let dead = false;
    const check = () => navigator.geolocation.getCurrentPosition((p) => { if (!dead) setNear(distanceKm({ lat: p.coords.latitude, lng: p.coords.longitude }, { lat, lng }) <= NEAR_KM); }, () => undefined, { maximumAge: 60_000, timeout: 8000 });
    navigator.permissions.query({ name: "geolocation" }).then((s) => { if (!dead && s.state === "granted") check(); }).catch(() => undefined);
    const vis = () => { if (document.visibilityState === "visible") navigator.permissions.query({ name: "geolocation" }).then((s) => { if (!dead && s.state === "granted") check(); }).catch(() => undefined); };
    document.addEventListener("visibilitychange", vis);
    return () => { dead = true; document.removeEventListener("visibilitychange", vis); };
  }, [open, lat, lng]);

  // the full-screen pass: keeps the screen on, Escape closes, the page behind is out of reach
  useEffect(() => {
    if (!full) return;
    opener.current = document.activeElement;
    const page = document.getElementById("c-page"); page?.setAttribute("inert", "");
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    document.documentElement.setAttribute("data-sheet-open", "");
    let lock: { release(): Promise<void> } | null = null, dead = false;
    const hold = async () => {
      try {
        const l = await (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock?.request("screen") ?? null;
        if (dead) l?.release().catch(() => undefined); else lock = l; // (closed before the phone answered: let it go at once)
      } catch { /* the phone said no: the screen may dim, the pass still works */ }
    };
    hold();
    const vis = () => { if (document.visibilityState === "visible") hold(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setFull(false); } else if (e.key === "Tab") { e.preventDefault(); closeBtn.current?.focus(); } };
    document.addEventListener("visibilitychange", vis); document.addEventListener("keydown", key);
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("visibilitychange", vis); document.removeEventListener("keydown", key);
      dead = true; lock?.release().catch(() => undefined);
      page?.removeAttribute("inert"); document.body.style.overflow = prev; document.documentElement.removeAttribute("data-sheet-open");
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [full]);

  const remind = () => {
    const alerts = [{ from: "end" as const, minutes: 20 }, ...(startMs - 10 * 60_000 > Date.now() ? [{ from: "start" as const, minutes: 10 }] : [])];
    const ics = pickupIcs({ uid: refNo, summary: t("cx.pass.icsTitle", { shop }), description: t("cx.pass.icsBody", { code, ref: refNo, window: windowText }), location: address, startMs, endMs, alerts });
    save(`pickup-${refNo}.ics`, new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    setMsg(t("cx.pass.reminderSaved"));
  };
  const picture = async () => {
    try {
      const img = new Image(); img.src = qr; await img.decode();
      const c = document.createElement("canvas"); c.width = 720; c.height = 1000;
      const g = c.getContext("2d"); if (!g) throw new Error("no canvas");
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#2a0a0a"; g.textAlign = "center";
      g.font = "800 44px system-ui, sans-serif"; g.fillText(shop.slice(0, 28), 360, 90, 640);
      g.font = "600 28px system-ui, sans-serif"; g.fillText(windowText, 360, 140, 640);
      g.drawImage(img, 120, 190, 480, 480);
      g.font = "800 96px ui-monospace, Menlo, monospace"; g.fillText(code.split("").join(" "), 360, 790, 640);
      g.font = "600 26px system-ui, sans-serif"; g.fillText(t("cx.pass.pictureFoot", { ref: refNo }), 360, 860, 640);
      g.font = "500 22px system-ui, sans-serif"; g.fillText(address.slice(0, 54), 360, 920, 640);
      await new Promise<void>((done, fail) => c.toBlob((b) => { if (b) { save(`pickup-${refNo}.png`, b); done(); } else fail(new Error("no image")); }, "image/png"));
      setMsg(t("cx.pass.pictureSaved"));
    } catch { setMsg(t("cx.pass.pictureFailed")); }
  };

  return (
    <div className="card flex flex-col gap-3 p-4">
      {near && (
        <div role="status" className="flex items-center gap-3 rounded-2xl bg-cream p-3 text-sm text-burgundy">
          <MapPin size={20} aria-hidden="true" className="shrink-0" /><span className="flex-1"><b>{t("cx.pass.near", { shop })}</b></span>
          <button type="button" onClick={() => setFull(true)} className="inline-flex min-h-[44px] items-center rounded-full bg-tomato px-4 text-sm font-extrabold text-white">{t("cx.pass.show")}</button>
        </div>
      )}
      <button type="button" data-testid="cx-pass-here" onClick={() => setFull(true)} className="btn-primary !py-4 text-base"><Maximize2 size={18} aria-hidden="true" className="mr-2 inline" />{t("cx.pass.here")}</button>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={remind} className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-line bg-white px-3 text-sm font-bold text-ink"><CalendarPlus size={16} aria-hidden="true" />{t("cx.pass.remind")}</button>
        <button type="button" onClick={picture} className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-line bg-white px-3 text-sm font-bold text-ink"><Download size={16} aria-hidden="true" />{t("cx.pass.picture")}</button>
      </div>
      <p role="status" className="min-h-[1rem] text-xs font-semibold text-veg">{msg}</p>
      <p className="text-[11px] text-muted">{t("cx.pass.note")}</p>
      {full && host && createPortal(
        <div role="dialog" aria-modal="true" aria-label={t("cx.pass.fullAria", { shop })} className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-white p-6 text-center text-burgundy">
          <button ref={closeBtn} type="button" onClick={() => setFull(false)} aria-label={t("cx.pass.close")} className="absolute right-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-sand"><X size={22} aria-hidden="true" /></button>
          <p className="text-lg font-extrabold">{shop}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={t("order.qrAlt", { ref: refNo })} className="aspect-square w-[min(82vw,52vh)] rounded-2xl border border-line" />
          <p className="font-mono text-[clamp(2.5rem,13vw,4.5rem)] font-extrabold tracking-[0.25em]" aria-label={t("order.fallbackAria", { code: code.split("").join(" ") })}>{code}</p>
          <p className="text-sm font-semibold text-muted">{windowText}</p>
          <p className="text-xs text-muted">{t("cx.pass.awake")}</p>
        </div>, host)}
    </div>
  );
}
