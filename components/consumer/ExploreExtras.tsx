"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BellPlus, BellRing, Repeat } from "lucide-react";
import { useT } from "@/components/I18n";
import { api } from "@/components/client";
import type { AlertsView } from "@/lib/consumer/alerts";
import { ReserveOnce } from "./ReserveOnce";
import { addWish, readWishes } from "./wishes";

/** what the "usual" card needs (the server sends only this, not the whole dish) */
export interface UsualSlim { listingId: string; title: string; restaurant: string; price: number; original: number; left: number; picks: number; method: "online" | "pay_at_pickup"; credit: boolean }

/** "Reserve my usual": the dish this customer has picked up most, when its restaurant has it on today; one tap reserves one portion. */
export function UsualCard({ u }: { u: UsualSlim }) {
  const { t, fmt } = useT();
  return (
    <section aria-labelledby="usual-h" className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-cream p-3.5">
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-tomato"><Repeat size={20} /></span>
      <div className="min-w-0 flex-1 basis-48">
        <h2 id="usual-h" className="text-xs font-bold text-burgundy">{t("cx.ru.title")}</h2>
        <p className="truncate text-sm font-extrabold text-ink"><Link href={`/c/listing/${u.listingId}`} className="underline-offset-2 hover:underline">{u.title}</Link></p>
        <p className="truncate text-xs text-muted">{u.restaurant} · {fmt.inr(u.price)} <s className="opacity-70">{fmt.inr(u.original)}</s> · {t("cx.left", { n: u.left })}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ReserveOnce listingId={u.listingId} method={u.method} credit={u.credit} className="whitespace-nowrap" />
      </div>
    </section>
  );
}

/** a small link to the alerts when something the customer is waiting for (a wish, a place they follow) is on offer now */
export function AlertsChip({ uid, followsLive }: { uid: string; followsLive: number }) {
  const { t } = useT();
  const [n, setN] = useState(followsLive);
  useEffect(() => {
    let dead = false;
    const w = readWishes(uid);
    if (!w.length) { setN(followsLive); return; }
    api<AlertsView>("/api/customer/alerts", { wishes: w }).then((d) => { if (!dead) setN(d.total); }).catch(() => undefined);
    return () => { dead = true; };
  }, [uid, followsLive]);
  if (n <= 0) return null;
  return <Link href="/c/alerts" className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-tomato px-4 text-sm font-extrabold text-white"><BellRing size={16} aria-hidden="true" />{t("cx.al.chip", { n })}</Link>;
}

/** keep the search or filters just chosen as an alert on this phone */
export function SaveAlertButton({ uid, qs, label }: { uid: string; qs: string; label: string }) {
  const { t } = useT();
  const [res, setRes] = useState<"" | "added" | "same" | "full" | "bad">("");
  useEffect(() => setRes(""), [qs]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setRes(addWish(uid, { kind: "search", label, qs }))} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-line bg-white px-4 text-sm font-bold text-ink"><BellPlus size={16} aria-hidden="true" />{t("cx.al.saveSearch")}</button>
      <span role="status" className="text-xs font-semibold text-veg">
        {res === "added" ? <>{t("cx.al.created")} <Link href="/c/alerts" className="underline">{t("cx.al.see")}</Link></> : res === "same" ? t("cx.al.same") : res === "full" ? <span className="text-tomato">{t("cx.al.full")}</span> : res === "bad" ? <span className="text-tomato">{t("cx.al.bad")}</span> : ""}
      </span>
    </div>
  );
}
