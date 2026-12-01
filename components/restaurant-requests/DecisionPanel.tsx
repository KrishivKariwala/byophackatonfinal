"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { REQUEST_LIMITS as L } from "@/lib/restaurant-request-options";

type Decision = "approve" | "needs_info" | "reject";
/** The admin's three answers. Asking for details and rejecting need words (the vendor reads them); approving can carry a welcome note and creates the restaurant. */
export function DecisionPanel({ id, problems = 0 }: { id: string; /** failed checks: approving then needs a written reason */ problems?: number }) {
  const { t } = useT();
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<Decision | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const go = async (decision: Decision) => {
    if (decision === "approve" && !window.confirm(t("rr.admin.approveConfirm"))) return;
    if (decision === "reject" && !window.confirm(t("rr.admin.rejectConfirm"))) return;
    setBusy(decision); setErr(null);
    try { await api(`/api/restaurant-requests/${id}/decision`, { decision, note }); setNote(""); router.refresh(); } catch (e) { setErr((e as Error).message); } finally { setBusy(null); }
  };
  const need = !note.trim();
  return (
    <section className="card flex flex-col gap-3 p-5" aria-labelledby="dp-h">
      <div><h2 id="dp-h" className="editorial text-2xl">{t("rr.admin.decide")}</h2><p className="text-sm text-muted">{t("rr.admin.decideHelp")}</p></div>
      <label className="label">{t("rr.admin.note")}<textarea className="input min-h-[96px]" value={note} onChange={(e) => setNote(e.target.value)} maxLength={L.messageMax} /></label>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary !min-h-[48px]" disabled={!!busy || (problems > 0 && need)} onClick={() => go("approve")}>{busy === "approve" ? t("rr.sending") : t("rr.admin.approve")}</button>
        <button type="button" className="btn-outline !min-h-[48px]" disabled={!!busy || need} onClick={() => go("needs_info")}>{t("rr.admin.askMore")}</button>
        <button type="button" className="btn-quiet !min-h-[48px] !text-tomato" disabled={!!busy || need} onClick={() => go("reject")}>{t("rr.admin.reject")}</button>
      </div>
      {problems > 0 && <p className="rounded-lg bg-sand p-3 text-sm font-semibold text-tomato">{t("rr.admin.problems", { n: problems })}</p>}
      <p className="text-xs text-muted">{t("rr.admin.noteNeeded")}</p>
      {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
    </section>
  );
}
