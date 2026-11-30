import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { readDb } from "@/lib/store";
import { getApplicationView } from "@/lib/applications";
import { StatusPill } from "@/components/bits";
import { DocViewer } from "../../../AdminClient";
import { ApplicationDecision } from "@/components/registration/ApplicationDecision";
import { RequestChat, type ChatMessage } from "@/components/restaurant-requests/RequestChat";
import { hoodLabel } from "@/components/i18n-helpers";
import { ApplicationChecks } from "@/components/registration/ApplicationChecks";
import { applicationChecks } from "@/lib/application-checks";
import { missingUploads } from "@/lib/uploads";
import { canNavigate, mapsSearchUrl } from "@/lib/geo";
import { now as clockNow } from "@/lib/store";
import type { Ngo, Vendor } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("reg.admin.reviewTitle") }; }

/** Reviewing one vendor or NGO registration: every answer, the documents, the chat, and the three answers. */
export default async function ReviewApplication({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const me = await requirePage("admin");
  const { kind, id } = await params;
  if (kind !== "vendor" && kind !== "ngo") notFound();
  const db = await readDb();
  const view = await getApplicationView(me, kind, id, db).catch(() => null);
  if (!view) notFound();
  const { t, fmt } = await getT();
  const r = view.record, d = r.details ?? {};
  const owner = db.profiles.find((p) => p.id === r.ownerId);
  const v = kind === "vendor" ? (r as Vendor) : undefined, n = kind === "ngo" ? (r as Ngo) : undefined;
  const outlet = v ? db.outlets.find((o) => o.vendorId === v.id) : undefined;
  const rows: [string, string][] = v ? [
    [t("rr.f.contactName"), v.contactName], [t("rr.f.phone"), v.phone], [t("rr.f.email"), v.email], [t("rr.f.address"), outlet?.address ?? "—"], [t("rr.f.area"), outlet ? hoodLabel(t, outlet.neighbourhood) : "—"],
    [t("rr.f.hours"), v.operatingHours], [t("onb.f.fssaiNumber"), v.fssaiNumber], [t("onb.f.payoutUpi"), v.payoutUpi],
  ] : [
    [t("onb.f.contactPerson"), n!.contactPerson], [t("rr.f.phone"), n!.phone], [t("rr.f.email"), n!.email], [t("onb.f.collectionAddress"), n!.address], [t("rr.f.area"), hoodLabel(t, n!.neighbourhood)],
    [t("onb.f.serviceAreaKm"), `${n!.serviceAreaKm} km`], [t("onb.f.capacityMeals"), String(n!.capacityMeals)], [t("onb.f.handling"), n!.handlingArrangements], [t("onb.f.registrationNumber"), n!.registrationNumber ?? "—"],
    [t("onb.f.eightyGNumber"), n!.eightyG ? `${n!.eightyG.number} (${n!.eightyG.validUntil})` : "—"], [t("onb.f.fssaiInfo"), n!.fssaiInfo ?? "—"],
  ];
  const answer = (k: string, val: string | number | boolean) => (k === "businessType" || k === "orgType" ? t(`reg.type.${val}`) : k === "monthlySales" || k === "fssaiType" ? t(`reg.opt.${k}.${val}`) : k === "dailyCustomers" || k === "peopleServedPerDay" || k === "staffCount" ? fmt.number(Number(val)) : typeof val === "boolean" ? t(val ? "reg.yes" : "reg.no") : String(val));
  const chat: ChatMessage[] = view.messages.map((m) => ({ id: m.id, authorId: m.authorId, authorRole: m.authorRole, kind: m.type, text: m.text, attachments: m.attachments, at: m.at }));
  const files = [...(v ? v.documents : n!.registrationDocs), ...(v?.logoUrl ? [v.logoUrl] : [])];
  const missing = await missingUploads(files); // (a file that cannot be opened is said so, and counts as a problem)
  const checks = applicationChecks(db, kind, r, clockNow(db), new Set(missing));
  const state = r.status === "Pending" ? (r.needsInfo ? "NeedsInfo" : "Waiting") : r.status;
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <Link href="/admin/approvals" className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("reg.admin.back")}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow text-burgundy">{t(`admin.kind.${kind}`)} · {t("reg.admin.registered", { when: fmt.dateTime(r.createdAt) })}</p><h1 className="page-title">{view.name}</h1><p className="text-sm text-muted">{owner?.name.split(" (")[0]} · {owner?.phone}</p></div>
        <span className="flex flex-wrap items-center gap-2"><StatusPill status={r.status} />{r.needsInfo && <span className="chip bg-peach text-burgundy">{t("reg.status.NeedsInfo")}</span>}
          <Link href={`/admin/approvals/${kind}/${id}/report`} className="btn-primary !min-h-[44px] !py-2" data-testid="preview-report"><FileText size={16} aria-hidden="true" />{t("rdoc.preview")}</Link></span>
      </div>
      <p className="rounded-xl bg-cream p-4 text-sm font-semibold text-burgundy" role="status">{t(`reg.admin.explain.${state}`, { reason: r.rejectionReason ?? "" })}</p>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          <ApplicationChecks result={checks} t={t} />
          <section className="card p-5" aria-labelledby="ap-core"><h2 id="ap-core" className="editorial text-2xl">{t("reg.admin.answers")}</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{rows.map(([k, val]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="break-words font-semibold">{val}</dd></div>)}</dl>
            {canNavigate(v ? outlet! : n!)
              ? <a className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-tomato underline" href={mapsSearchUrl({ ...(v ? { ...outlet!, name: v.businessName } : { ...n!, name: n!.orgName }) })} target="_blank" rel="noreferrer" data-testid="admin-maps-link">{t("chk.placeOpen")}</a>
              : <p className="mt-3 text-xs text-muted" data-testid="no-directions">{t("loc.demoPlace")}</p>}</section>
          <section className="card p-5" aria-labelledby="ap-extra"><h2 id="ap-extra" className="editorial text-2xl">{t("reg.admin.verification")}</h2>
            {Object.keys(d).length === 0 ? <p className="mt-2 text-sm text-muted">{t("reg.admin.noExtra")}</p> : (
              <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{Object.entries(d).map(([k, val]) => <div key={k}><dt className="text-xs text-muted">{t(`reg.f.${k}`)}</dt><dd className="break-words font-semibold">{answer(k, val)}</dd></div>)}</dl>
            )}</section>
          <section className="card p-5" aria-labelledby="ap-docs"><h2 id="ap-docs" className="editorial text-2xl">{t("reg.admin.documents")}</h2>
            <div className="mt-3"><DocViewer docs={files} missing={missing} /></div></section>
        </div>
        <div className="flex flex-col gap-5 lg:sticky lg:top-4 lg:self-start">
          {r.status !== "Approved" && <ApplicationDecision kind={kind} id={r.id} problems={checks.bad} />}
          <RequestChat endpoint={`/api/applications/${kind}/${r.id}/messages`} messages={chat} people={view.people} viewerId={me.id} canPost={r.status !== "Rejected"} eventPrefix="reg.event" rolePrefix="reg.role" closedNote={t("reg.chatClosed")} />
        </div>
      </div>
    </div>
  );
}
