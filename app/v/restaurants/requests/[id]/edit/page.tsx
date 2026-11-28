import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { vendorScope } from "@/lib/p2/scope";
import { getRequestView } from "@/lib/restaurant-requests";
import { RequestForm } from "@/components/restaurant-requests/RequestForm";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("rr.editTitle") }; }

/** Change a request the admin sent back ("Needs info") and send it in again. */
export default async function EditRequest({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePage("vendor");
  const scope = await vendorScope(me);
  if (!scope.ctx?.vendor) redirect("/v/new");
  const { id } = await params;
  const view = await getRequestView(me, id).catch(() => null);
  if (!view) notFound();
  if (view.request.status !== "Needs info" || !scope.can("outlet.manage")) redirect(`/v/restaurants/requests/${id}`);
  const { t } = await getT();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <Link href={`/v/restaurants/requests/${id}`} className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rr.backToRequest")}</Link>
      <div><p className="eyebrow text-burgundy">{view.request.ref}</p><h1 className="page-title">{t("rr.editTitle")}</h1><p className="mt-1 text-sm text-muted">{t("rr.editIntro")}</p></div>
      <RequestForm ownerName={me.name} ownerPhone={me.phone ?? ""} existing={view.request} />
    </div>
  );
}
