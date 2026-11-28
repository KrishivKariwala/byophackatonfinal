"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";

/** What the vendor can do with their request right now: change it (only after the admin asked for more details) or withdraw it. */
export function RequestActions({ id, status }: { id: string; status: "Submitted" | "Needs info" | "Approved" | "Rejected" | "Withdrawn" }) {
  const { t } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (status === "Approved") return <Link href="/v/outlets" className="btn-primary self-start !px-6">{t("rr.goToRestaurants")}</Link>;
  if (status !== "Submitted" && status !== "Needs info") return null;
  const withdraw = async () => {
    if (!window.confirm(t("rr.withdrawConfirm"))) return;
    setBusy(true); setErr(null);
    try { await api(`/api/restaurant-requests/${id}`, undefined, "DELETE"); router.refresh(); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        {status === "Needs info" && <Link href={`/v/restaurants/requests/${id}/edit`} className="btn-primary !px-6">{t("rr.editAndResubmit")}</Link>}
        <button type="button" className="btn-quiet" disabled={busy} onClick={withdraw}>{t("rr.withdraw")}</button>
      </div>
      {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
    </div>
  );
}
