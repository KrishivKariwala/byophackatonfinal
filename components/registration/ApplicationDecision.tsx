"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";

type Answer = "approve" | "info" | "reject";
/** The admin's three answers on a registration: verify (approve), ask for more details, or reject with a reason. Asking and rejecting need words the applicant reads. */
export function ApplicationDecision({ kind, id, problems = 0 }: { kind: "vendor" | "ngo"; id: string; /** failed automatic checks: approving then needs a written reason */ problems?: number }) {
  const { t } = useT();
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<Answer | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const go = async (a: Answer) => {
    if (a === "approve" && !window.confirm(problems > 0 ? t("reg.admin.approveAnywayConfirm", { count: problems }) : t("reg.admin.approveConfirm"))) return;
    if (a === "reject" && !window.confirm(t("reg.admin.rejectConfirm"))) return;
    setBusy(a); setErr(null);
    try {
      if (a === "info") await api(`/api/applications/${kind}/${id}/info`, { note });
      else await api("/api/admin/approve", { kind, id, status: a === "approve" ? "Approved" : "Rejected", reason: note.trim() || undefined, ...(a === "approve" && problems > 0 ? { override: true } : {}) });
      setNote(""); router.refresh();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(null); }
  };
  const need = note.trim().length < 3;
  return (
    <section className="card flex flex-col gap-3 p-5" aria-labelledby="ad-h">
      <div><h2 id="ad-h" className="editorial text-2xl">{t("rr.admin.decide")}</h2><p className="text-sm text-muted">{t("reg.admin.decideHelp")}</p></div>
      <label className="label">{t("reg.admin.note")}<textarea className="input min-h-[96px]" value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} /></label>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary !min-h-[48px]" disabled={!!busy || (problems > 0 && need)} onClick={() => go("approve")}>{busy === "approve" ? t("rr.sending") : problems > 0 ? t("reg.admin.approveAnyway") : t("reg.admin.approve")}</button>
        <button type="button" className="btn-outline !min-h-[48px]" disabled={!!busy || need} onClick={() => go("info")}>{t("rr.admin.askMore")}</button>
        <button type="button" className="btn-quiet !min-h-[48px] !text-tomato" disabled={!!busy || need} onClick={() => go("reject")}>{t("rr.admin.reject")}</button>
      </div>
      {problems > 0 && <p className="text-sm font-semibold text-tomato">{t("reg.admin.approveBlocked", { count: problems })}</p>}
      <p className="text-xs text-muted">{t("rr.admin.noteNeeded")}</p>
      {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
    </section>
  );
}
