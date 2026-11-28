"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";

type Res = { kind: "hold"; holdId: string } | { kind: "reservation"; reservationId: string };

/**
 * One tap to reserve one portion of a dish you have had before: it goes straight to the same place the full reserve box does (the test checkout, or the pickup pass
 * for pay-at-pickup). Anything that needs a choice (quantity, another payment way) is one tap away on the dish itself.
 */
export function ReserveOnce({ listingId, method, credit, label, className = "", onDone }: { listingId: string; method: "online" | "pay_at_pickup"; credit: boolean; label?: string; className?: string; onDone?: () => void }) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await api<Res>("/api/reservations", { listingId, qty: 1, method, useCredit: credit });
      onDone?.();
      router.push(r.kind === "hold" ? `/c/checkout/${r.holdId}` : `/c/orders/${r.reservationId}`);
    } catch (e) { setErr((e as Error).message); router.refresh(); } finally { setBusy(false); }
  };
  return (
    <span className="flex flex-col items-end gap-1">
      <button type="button" onClick={go} disabled={busy} className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-tomato px-4 text-sm font-extrabold text-white disabled:opacity-60 ${className}`}>
        <Zap size={16} aria-hidden="true" />{busy ? t("listing.reserving") : label ?? t("cx.ru.reserve")}
      </button>
      {err && <span role="alert" className="max-w-[16rem] text-right text-xs font-semibold text-tomato">{err}</span>}
    </span>
  );
}
