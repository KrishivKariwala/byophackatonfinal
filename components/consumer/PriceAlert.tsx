"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BellRing } from "lucide-react";
import { useT } from "@/components/I18n";
import { addWish } from "./wishes";

/** "Tell me when it is ₹X or less": prices are set by the restaurant (they step down on a schedule), so the customer can wait for the price they like. Kept on this phone. */
export function PriceAlert({ uid, listingId, title, price, nextDrop }: { uid?: string; listingId: string; title: string; price: number; nextDrop?: number }) {
  const { t, fmt } = useT();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(String(nextDrop ?? Math.max(1, Math.floor(price * 0.8))));
  const [res, setRes] = useState<"" | "added" | "same" | "full" | "bad">("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) field.current?.select(); }, [open]); // the button that opened it is gone: focus moves to the price
  if (!uid || price < 2) return null;
  const save = () => {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n) || n < 1 || n >= price) { setRes("bad"); return; }
    setRes(addWish(uid, { kind: "price", label: title, listingId, targetPrice: n }));
  };
  return (
    <div className="rounded-2xl border border-line p-3">
      {!open ? (
        <button type="button" data-testid="cx-pa-open" onClick={() => setOpen(true)} aria-expanded="false" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-tomato"><BellRing size={16} aria-hidden="true" />{t("cx.pa.open")}</button>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor={`pa-${listingId}`} className="text-sm font-bold text-ink">{t("cx.pa.label", { price: fmt.inr(price) })}</label>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="font-bold">₹</span>
            <input ref={field} id={`pa-${listingId}`} type="number" inputMode="numeric" min={1} max={price - 1} value={val} onChange={(e) => { setVal(e.target.value); setRes(""); }} className="h-11 w-24 rounded-xl border-2 border-line px-3 text-base" />
            <button type="button" onClick={save} className="inline-flex min-h-[44px] items-center rounded-full bg-tomato px-4 text-sm font-extrabold text-white">{t("cx.pa.save")}</button>
          </div>
          <p role="status" className={`text-xs font-semibold ${res === "bad" || res === "full" ? "text-tomato" : "text-veg"}`}>
            {res === "added" ? t("cx.pa.saved") : res === "same" ? t("cx.pa.same") : res === "full" ? t("cx.al.full") : res === "bad" ? t("cx.pa.bad", { price: fmt.inr(price) }) : ""}
          </p>
          {res === "added" || res === "same" ? <Link href="/c/alerts" className="inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.al.see")}</Link> : <p className="text-xs text-muted">{t("cx.pa.note")}</p>}
        </div>
      )}
    </div>
  );
}
