import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { now as clockNow, readDb } from "@/lib/store";
import { missingUploads } from "@/lib/uploads";
import { restaurantChecks } from "@/lib/restaurant-request-checks";
import { getRequestView } from "@/lib/restaurant-requests";
import { RequestStatusChip } from "@/components/restaurant-requests/RequestStatusChip";
import { RequestSummary } from "@/components/restaurant-requests/RequestSummary";
import { RequestChat } from "@/components/restaurant-requests/RequestChat";
import { DecisionPanel } from "@/components/restaurant-requests/DecisionPanel";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("rr.admin.reviewTitle") }; }

/** Reviewing one restaurant request: everything that was sent, the chat with the vendor, and the three answers. */
export default async function AdminRequest({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePage("admin");
  const { id } = await params;
  const db = await readDb();
  const view = await getRequestView(me, id, db).catch(() => null);
  if (!view) notFound();
  const { t, fmt } = await getT();
  const r = view.request, open = r.status === "Submitted" || r.status === "Needs info";
  const vendor = db.vendors.find((v) => v.id === r.vendorId);
  const gone = new Set(await missingUploads(r.documents ?? []));
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <Link href="/admin/restaurants" className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rr.admin.back")}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow text-burgundy">{r.ref} · {t("rr.revision", { n: r.revision })}</p><h1 className="page-title">{r.restaurantName} <span className="text-lg font-semibold text-muted">· {r.branch.name}</span></h1>
          <p className="text-sm text-muted">{t("rr.admin.from", { vendor: vendor?.businessName ?? "—", who: view.people[r.submittedBy] ?? "—", when: fmt.dateTime(r.createdAt) })}</p></div>
        <div className="flex flex-wrap items-center gap-3"><RequestStatusChip status={r.status} /><Link href={`/admin/restaurants/${r.id}/report`} className="btn-outline !min-h-[44px] !py-2" data-testid="preview-report"><FileText size={16} aria-hidden="true" />{t("rdoc.preview")}</Link></div>
      </div>
      {r.status === "Approved" && <p className="rounded-xl bg-[#E6F2E9] p-4 text-sm font-semibold text-veg" role="status">{t("rr.admin.approvedNote")}</p>}
      {r.status === "Rejected" && <p className="rounded-xl bg-sand p-4 text-sm font-semibold text-tomato" role="status">{t("rr.explain.Rejected", { reason: r.decisionNote ?? "" })}</p>}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <RequestSummary r={r} />
        <div className="flex flex-col gap-5 lg:sticky lg:top-4 lg:self-start">
          {open && <DecisionPanel id={r.id} problems={restaurantChecks(db, r, clockNow(db), gone).bad} />}
          <RequestChat endpoint={`/api/restaurant-requests/${r.id}/messages`} messages={view.messages} people={view.people} viewerId={me.id} canPost={open || r.status === "Approved"} />
        </div>
      </div>
    </div>
  );
}
