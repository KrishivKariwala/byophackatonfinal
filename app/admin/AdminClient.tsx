"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, FileWarning, Eye } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { Popover } from "@/components/Popover";

const isUpload = (d: string) => d.startsWith("/api/uploads/");
const isPdf = (d: string) => d.toLowerCase().endsWith(".pdf");

/** Document viewer: uploaded images/PDFs open inline; legacy demo entries are file names only. */
export function DocViewer({ docs, missing = [] }: { docs: string[]; /** uploaded files that are no longer there */ missing?: string[] }) {
  const { t } = useT();
  const [open, setOpen] = useState<string | null>(null);
  if (docs.length === 0) return <p className="text-xs font-semibold text-tomato">{t("admin.noDocsAttached")}</p>;
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-2">
        {docs.map((d, i) => {
          const label = isUpload(d) ? t(isPdf(d) ? "admin.docPdf" : "admin.docN", { n: i + 1 }) : d;
          return (
            <li key={d + i}>
              {missing.includes(d) ? (
                <span className="chip bg-peach text-burgundy" data-testid="doc-missing"><FileWarning size={14} aria-hidden="true" />{t("admin.docMissing", { n: i + 1 })}</span>
              ) : isUpload(d) ? (
                <button type="button" onClick={() => setOpen(open === d ? null : d)} aria-expanded={open === d} className="btn-quiet !min-h-[44px] !py-2"><Eye size={16} aria-hidden="true" />{label}</button>
              ) : (
                <span className="chip bg-sand text-muted" title={t("admin.demoRecord")}><FileText size={14} aria-hidden="true" />{label}</span>
              )}
            </li>
          );
        })}
      </ul>
      {open && (isPdf(open)
        ? <iframe title={t("admin.docPreview")} src={open} className="h-96 w-full rounded-xl border border-line" />
        // eslint-disable-next-line @next/next/no-img-element
        : <img alt={t("admin.docAlt")} src={open} className="max-h-96 w-auto rounded-xl border border-line object-contain" />)}
    </div>
  );
}

/** `blocked`: the automatic checks found problems, so approving happens on the review page, where the admin reads them and writes why. */
export function DecideButtons({ k, blocked }: { k: string; blocked?: boolean }) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const decide = async (decision: "Approved" | "Rejected") => {
    setBusy(true); setErr(null);
    try { await api(`/api/admin/approvals/${encodeURIComponent(k)}/decide`, { decision, reason }); router.refresh(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-2">
      {!rejecting ? (
        <div className="flex gap-2">
          {!blocked && <button className="btn-primary !min-h-[44px]" disabled={busy} onClick={() => decide("Approved")}>{t("admin.approve")}</button>}
          <button className="btn-outline !min-h-[44px]" disabled={busy} onClick={() => setRejecting(true)}>{t("admin.rejectEllipsis")}</button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="label">{t("admin.rejectReason")}
            <textarea className="input min-h-16" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          <div className="flex gap-2">
            <button className="btn-primary !min-h-[44px]" disabled={busy || reason.trim().length < 3} onClick={() => decide("Rejected")}>{t("admin.confirmReject")}</button>
            <button className="btn-quiet !min-h-[44px]" onClick={() => setRejecting(false)}>{t("common.back")}</button>
          </div>
        </div>
      )}
      {err && <span role="alert" className="text-xs font-semibold text-tomato">{err}</span>}
    </div>
  );
}

// `label` is the catalog key of the button text; `id` is what the API receives.
const ACTIONS: { id: string; label: string; needs?: "canHide" | "canSuspend" | "canRefund"; danger?: boolean }[] = [
  { id: "dismiss", label: "admin.act.dismiss" },
  { id: "warn", label: "admin.act.warn", needs: "canSuspend" },
  { id: "hide_listing", label: "admin.act.hide_listing", needs: "canHide" },
  { id: "suspend_account", label: "admin.act.suspend_account", needs: "canSuspend", danger: true },
  { id: "refund_order", label: "admin.act.refund_order", needs: "canRefund" },
];

export function ReportActions({ id, can }: { id: string; can: { canHide: boolean; canSuspend: boolean; canRefund: boolean } }) {
  const router = useRouter();
  const { t } = useT();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const act = async (action: string, label: string) => {
    if (action !== "dismiss" && action !== "warn" && !window.confirm(t("admin.actConfirm", { action: label }))) return;
    setBusy(true); setErr(null);
    try { await api(`/api/admin/reports/${id}/action`, { action, note }); router.refresh(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-2">
      <label className="label">{t("admin.noteLabel")}
        <input className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      {(() => {
        const allowed = ACTIONS.filter((a) => !a.needs || can[a.needs]);
        const dismiss = allowed.find((a) => a.id === "dismiss");
        const rest = allowed.filter((a) => a.id !== "dismiss");
        return (
          <div className="flex flex-wrap items-start gap-2">
            {dismiss && <button disabled={busy} onClick={() => act(dismiss.id, t(dismiss.label))} className="btn btn-outline !min-h-[44px]">{t(dismiss.label)}</button>}
            {rest.length > 0 && (
              <Popover fixed align="left" panelClass="w-56" panelWidth={224} label={t("admin.takeAction")} buttonClass="border border-line !bg-white"
                icon={<><span>{t("admin.takeAction")}</span><ChevronDown size={14} aria-hidden="true" /></>}>
                {(close) => (
                  <ul className="flex flex-col">
                    {rest.map((a) => (
                      <li key={a.id} className={a.danger ? "mt-1 border-t border-line pt-1" : ""}>
                        <button type="button" role="menuitem" disabled={busy} onClick={() => { close(); act(a.id, t(a.label)); }}
                          className={`flex min-h-[44px] w-full items-center rounded-xl px-3 text-left text-sm font-semibold hover:bg-cream disabled:opacity-50 ${a.danger ? "text-tomato" : "text-ink"}`}>{t(a.label)}</button>
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>
            )}
          </div>
        );
      })()}
      {err && <span role="alert" className="text-xs font-semibold text-tomato">{err}</span>}
    </div>
  );
}
