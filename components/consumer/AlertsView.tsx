"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, Heart, Trash2, TrendingDown } from "lucide-react";
import { useT } from "@/components/I18n";
import { api } from "@/components/client";
import type { AlertsView as AlertsData, WishResult } from "@/lib/consumer/alerts";
import { MAX_WISHES, type Wish } from "@/lib/consumer/wish";
import { addWish, readWishes, removeWish } from "./wishes";

const KMS = [1, 2, 5, 10];

/**
 * Alerts. A wish ("veg under ₹150 within 2 km") or a price wait on one dish is kept on this phone and checked against live dishes whenever the app is open; places you
 * follow show here when they have food on. There is no push message yet: the alerts are what you see when you open the app (and the dot on Explore).
 */
export function AlertsView({ uid }: { uid: string }) {
  const { t, fmt } = useT();
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [data, setData] = useState<AlertsData | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({ q: "", max: "", veg: false, km: 5 });
  const [formMsg, setFormMsg] = useState("");
  const wishHead = useRef<HTMLHeadingElement>(null);

  const check = useCallback(async (list: Wish[]) => {
    setErr(null);
    try { setData(await api<AlertsData>("/api/customer/alerts", { wishes: list })); } catch (e) { setErr((e as Error).message); }
  }, []);
  useEffect(() => { const w = readWishes(uid); setWishes(w); check(w); }, [uid, check]);

  const remove = (id: string) => { removeWish(uid, id); const w = readWishes(uid); setWishes(w); check(w); wishHead.current?.focus(); }; // (the button that was pressed is gone: focus goes to the list heading)
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const max = form.max ? Math.round(Number(form.max)) : 0;
    const q = form.q.trim();
    if (!q && !(max > 0)) { setFormMsg(t("cx.al.needOne")); return; }
    const u = new URLSearchParams();
    if (q) u.set("q", q); if (max > 0) u.set("max", String(Math.min(5000, max))); if (form.veg) u.set("diet", "veg"); u.set("km", String(form.km));
    const label = [q || t("cx.al.anything"), max > 0 ? t("cx.al.under", { price: fmt.inr(max) }) : "", form.veg ? t("cx.al.vegOnly") : "", t("cx.km", { n: form.km })].filter(Boolean).join(" · ");
    const r = addWish(uid, { kind: "search", label, qs: u.toString() });
    setFormMsg(r === "added" ? t("cx.al.created") : r === "same" ? t("cx.al.same") : r === "bad" ? t("cx.al.bad") : t("cx.al.full"));
    if (r === "added") { setForm({ q: "", max: "", veg: false, km: form.km }); const w = readWishes(uid); setWishes(w); check(w); }
  };
  const by = new Map<string, WishResult>((data?.wishes ?? []).map((x) => [x.id, x]));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[22px] font-extrabold text-ink sm:page-title">{t("cx.al.title")}</h1>
        <p className="text-sm text-muted">{t("cx.al.note")}</p>
      </div>
      {err && <p role="alert" className="rounded-xl bg-sand p-3 text-sm font-semibold text-tomato">{err}</p>}

      <section aria-labelledby="al-follow-h" className="rounded-3xl border border-line bg-white p-4">
        <h2 id="al-follow-h" className="flex items-center gap-2 text-base font-extrabold text-ink"><Heart size={18} aria-hidden="true" />{t("cx.al.follows")}</h2>
        {!data ? <p className="mt-2 text-sm text-muted">{t("cx.updating")}</p> : data.follows.length ? (
          <ul className="mt-2 divide-y divide-line">
            {data.follows.map((f) => (
              <li key={f.vendorId}><Link href={`/c?q=${encodeURIComponent(f.name)}`} className="flex min-h-[52px] items-center justify-between gap-2 py-2 text-sm"><b className="min-w-0 truncate text-ink">{f.name}</b><span className="shrink-0 text-xs font-bold text-veg">{t("cx.al.nowOn", { n: f.live })}</span></Link></li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-muted">{t("cx.al.followsNone")} <Link href="/c/following" className="font-bold text-tomato underline">{t("nav.following")}</Link></p>}
      </section>

      <section aria-labelledby="al-wish-h" className="flex flex-col gap-3">
        <h2 id="al-wish-h" ref={wishHead} tabIndex={-1} className="flex items-center gap-2 text-base font-extrabold text-ink outline-none"><BellRing size={18} aria-hidden="true" />{t("cx.al.wishes")} <span className="text-xs font-bold text-muted">{wishes?.length ?? 0}/{MAX_WISHES}</span></h2>
        {wishes && wishes.length === 0 && <p className="rounded-2xl border border-dashed border-line bg-white p-4 text-sm text-muted">{t("cx.al.none")}</p>}
        <ul className="flex flex-col gap-3">
          {(wishes ?? []).map((w) => {
            const r = by.get(w.id);
            return (
              <li key={w.id} className="rounded-2xl border border-line bg-white p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <b className="block truncate text-sm text-ink">{w.kind === "price" ? t("cx.al.priceLabel", { title: w.label, price: fmt.inr(w.targetPrice ?? 0) }) : w.label}</b>
                    {!r ? <span className="text-xs text-muted">{t("cx.updating")}</span> : w.kind === "price" && r.price ? (
                      !r.price.live ? <span className="text-xs font-semibold text-muted">{t("cx.al.ended")}</span>
                        : r.matched ? <span className="text-xs font-bold text-veg">{t("cx.al.priceHit", { now: fmt.inr(r.price.now) })}</span>
                        : <span className="text-xs text-muted">{t("cx.al.priceWait", { now: fmt.inr(r.price.now) })}{r.price.nextDrop && <span className="mt-0.5 flex items-center gap-1 font-semibold text-burgundy"><TrendingDown size={12} aria-hidden="true" />{t("cx.dropsTo", { price: fmt.inr(r.price.nextDrop.price), when: fmt.time(r.price.nextDrop.atMs) })}</span>}</span>
                    ) : <span className={`text-xs font-bold ${r.matched ? "text-veg" : "text-muted"}`}>{r.matched ? t("cx.al.nowOn", { n: r.matched }) : t("cx.al.nothingYet")}</span>}
                  </div>
                  <button type="button" onClick={() => remove(w.id)} aria-label={t("cx.al.remove", { name: w.label })} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:bg-sand"><Trash2 size={18} aria-hidden="true" /></button>
                </div>
                {r && r.hits.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-1">
                    {r.hits.map((h) => <li key={h.id}><Link href={`/c/listing/${h.id}`} className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-cream px-3 text-sm"><span className="min-w-0 truncate"><b>{h.title}</b> <span className="text-xs text-muted">{h.restaurant}</span></span><span className="shrink-0 font-bold">{fmt.inr(h.price)}</span></Link></li>)}
                  </ul>
                )}
                {w.kind === "search" && w.qs && r && r.matched > 0 && <Link href={`/c?${w.qs}`} className="mt-1 inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.al.seeAll", { n: r.matched })}</Link>}
              </li>
            );
          })}
        </ul>
      </section>

      <form onSubmit={create} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4" aria-labelledby="al-new-h">
        <h2 id="al-new-h" className="text-base font-extrabold text-ink">{t("cx.al.new")}</h2>
        <label className="flex flex-col gap-1 text-sm font-bold text-ink">{t("cx.al.what")}
          <input value={form.q} onChange={(e) => { setForm({ ...form, q: e.target.value }); setFormMsg(""); }} maxLength={60} placeholder={t("cx.searchPlaceholder")} className="h-12 rounded-xl border-2 border-line px-3 text-base font-normal" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm font-bold text-ink">{t("cx.al.maxPrice")}
            <input type="number" inputMode="numeric" min={1} max={5000} value={form.max} onChange={(e) => { setForm({ ...form, max: e.target.value }); setFormMsg(""); }} className="h-12 rounded-xl border-2 border-line px-3 text-base font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink">{t("cx.al.within")}
            <select value={form.km} onChange={(e) => setForm({ ...form, km: Number(e.target.value) })} className="h-12 rounded-xl border-2 border-line bg-white px-3 text-base font-normal">{KMS.map((k) => <option key={k} value={k}>{t("cx.km", { n: k })}</option>)}</select>
          </label>
        </div>
        <label className="flex min-h-[44px] items-center gap-3 text-sm font-bold text-ink"><input type="checkbox" checked={form.veg} onChange={(e) => setForm({ ...form, veg: e.target.checked })} className="h-5 w-5 accent-tomato" />{t("cx.al.vegOnly")}</label>
        <button type="submit" className="btn-primary !min-h-[48px]">{t("cx.al.create")}</button>
        <p role="status" className="min-h-[1rem] text-xs font-semibold text-burgundy">{formMsg}</p>
      </form>
    </div>
  );
}
