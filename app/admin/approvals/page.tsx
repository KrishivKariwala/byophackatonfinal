import { ChevronRight, FileText, ShieldCheck, Store } from "lucide-react";
import { readDb } from "@/lib/store";
import { requirePage } from "@/lib/guard";
import { approvalsQueue } from "@/lib/admin";
import Link from "next/link";
import { StatusPill } from "@/components/bits";
import { DecideButtons, DocViewer } from "../AdminClient";
import { VerdictChip } from "@/components/registration/ApplicationChecks";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.adminApprovals") };
}

export default async function Approvals() {
  await requirePage("admin");
  const { t, fmt } = await getT();
  const q = await approvalsQueue();
  const requests = ((await readDb()).restaurantRequests ?? []).filter((r) => r.status === "Submitted").length;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div><h1 className="page-title">{t("admin.approvalsTitle")}</h1><p className="text-sm text-muted">{t("admin.approvalsHelp")}</p></div>
      <Link href="/admin/restaurants" className="card flex min-h-[56px] items-center justify-between gap-3 p-4 text-sm font-bold text-burgundy hover:shadow-md">
        <span className="flex items-center gap-2"><Store size={18} className="text-tomato" aria-hidden="true" />{t("rr.admin.fromApprovals", { n: requests })}</span><ChevronRight size={18} aria-hidden="true" />
      </Link>
      {q.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-8 text-center"><ShieldCheck size={32} className="text-tomato" aria-hidden="true" /><h2 className="editorial text-2xl">{t("admin.queueEmptyTitle")}</h2><p className="text-sm text-muted">{t("admin.newApps")}</p></div>
      ) : (
        <ul className="flex flex-col gap-4">
          {q.map((a) => (
            <li key={a.key} className="card flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-bold">{a.name} <span className="text-xs font-semibold uppercase text-muted">· {t(`admin.kind.${a.kind}`)}</span></p>
                <span className="flex flex-wrap items-center gap-2"><StatusPill status={a.status} />{a.status !== "Approved" && <VerdictChip result={a.check} t={t} />}{a.needsInfo && <span className="chip bg-peach text-burgundy">{t("reg.status.NeedsInfo")}</span>}</span>
              </div>
              <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {a.rows.map((r) => (<div key={r.key}><dt className="inline text-xs text-muted">{t(`adm.f.${r.key}`)}: </dt><dd className="inline font-semibold">{r.valueKey ? t(r.valueKey, r.vars) : r.value}</dd></div>))}
                <div><dt className="inline text-xs text-muted">{t("admin.submitted")} </dt><dd className="inline font-semibold">{fmt.dateTime(a.submittedAt)}</dd></div>
              </dl>
              {a.reason && <p className="text-xs text-tomato">{t("admin.rejected", { reason: a.reason })}</p>}
              <DocViewer docs={a.documents} missing={a.missing} />
              <div className="flex flex-wrap items-center gap-3"><Link href={`/admin/approvals/${a.kind}/${a.id}/report`} className="btn-outline !min-h-[44px] !py-2" data-testid="preview-report"><FileText size={16} aria-hidden="true" />{t("rdoc.preview")}</Link><Link href={`/admin/approvals/${a.kind}/${a.id}`} className="btn-quiet !min-h-[44px] !py-2">{t("reg.admin.reviewChat")}</Link>{a.status === "Pending" || a.status === "Rejected" ? <DecideButtons k={a.key} blocked={a.check.verdict === "problems"} /> : null}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
