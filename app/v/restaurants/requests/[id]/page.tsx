import Link from "next/link";
import { ArrowLeft, Check, Clock, MessageCircleQuestion } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { vendorScope } from "@/lib/p2/scope";
import { getRequestView } from "@/lib/restaurant-requests";
import { RequestStatusChip } from "@/components/restaurant-requests/RequestStatusChip";
import { RequestSummary } from "@/components/restaurant-requests/RequestSummary";
import { RequestChat } from "@/components/restaurant-requests/RequestChat";
import { RequestActions } from "@/components/restaurant-requests/RequestActions";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("rr.detailTitle") }; }

/** One restaurant request, from the vendor's side: where it stands, the chat with the admin, what was sent, and what they can do next. */
export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePage("vendor");
  const scope = await vendorScope(me);
  if (!scope.ctx?.vendor) redirect("/v/new");
  const { id } = await params;
  const view = await getRequestView(me, id).catch(() => null);
  if (!view) notFound();
  const { t, fmt } = await getT();
  const r = view.request, open = r.status === "Submitted" || r.status === "Needs info";
  const canPost = (open || r.status === "Approved") && scope.can("outlet.manage");
  const steps = [
    { label: t("rr.step.sent"), done: true, Icon: Check },
    { label: r.status === "Needs info" ? t("rr.step.moreInfo") : t("rr.step.review"), done: r.status !== "Submitted", active: open, Icon: r.status === "Needs info" ? MessageCircleQuestion : Clock },
    { label: r.status === "Rejected" ? t("rr.step.rejected") : r.status === "Withdrawn" ? t("rr.step.withdrawn") : t("rr.step.listed"), done: r.status === "Approved" || r.status === "Rejected" || r.status === "Withdrawn", Icon: Check },
  ];
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6">
      <Link href="/v/outlets" className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rr.backToRestaurants")}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow text-burgundy">{r.ref} · {t("rr.revision", { n: r.revision })}</p><h1 className="page-title">{r.restaurantName}</h1><p className="text-sm text-muted">{r.branch.name} · {t("rr.updated", { when: fmt.dateTime(r.updatedAt) })}</p></div>
        <RequestStatusChip status={r.status} />
      </div>

      <ol className="grid grid-cols-3 gap-2" aria-label={t("rr.progress")}>
        {steps.map((s, i) => (
          <li key={i} className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center text-xs font-bold ${s.done ? "border-veg bg-[#E6F2E9] text-veg" : s.active ? "border-tomato bg-cream text-burgundy" : "border-line bg-white text-muted"}`} aria-current={s.active ? "step" : undefined}>
            <s.Icon size={18} aria-hidden="true" />{s.label}
          </li>
        ))}
      </ol>
      <p className="rounded-xl bg-cream p-4 text-sm font-semibold text-burgundy" role="status">{t(`rr.explain.${r.status}`, { reason: r.decisionNote ?? "" })}</p>
      <RequestActions id={r.id} status={r.status} />
      <RequestChat endpoint={`/api/restaurant-requests/${r.id}/messages`} messages={view.messages} people={view.people} viewerId={me.id} canPost={canPost} closedNote={open || r.status === "Approved" ? undefined : t("rr.chat.closed")} />
      <details className="group"><summary className="btn-quiet w-fit cursor-pointer list-none">{t("rr.showDetails")}</summary><div className="mt-4"><RequestSummary r={r} /></div></details>
    </div>
  );
}
