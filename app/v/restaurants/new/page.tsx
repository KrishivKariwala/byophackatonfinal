import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { vendorScope } from "@/lib/p2/scope";
import { requestsAvailable } from "@/lib/restaurant-requests";
import { RequestForm } from "@/components/restaurant-requests/RequestForm";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("rr.newTitle") }; }

/** "Add a restaurant": the request form. Nothing is listed when it is sent; an admin reviews it first. */
export default async function NewRestaurant() {
  const me = await requirePage("vendor");
  const scope = await vendorScope(me);
  const v = scope.ctx?.vendor;
  if (!v || v.status !== "Approved") redirect("/v/new");
  if (!scope.can("outlet.manage")) redirect("/v/outlets");
  const { t } = await getT();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <Link href="/v/outlets" className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rr.backToRestaurants")}</Link>
      <div><p className="eyebrow text-burgundy">{t("rr.eyebrow")}</p><h1 className="page-title">{t("rr.newTitle")}</h1><p className="mt-1 text-sm text-muted">{t("rr.newIntro")}</p></div>
      {requestsAvailable() ? <RequestForm ownerName={me.name.replace(/\s*\((Demo[^)]*)\)\s*$/, "")} ownerPhone={me.phone ?? ""} /> : <p role="status" className="card p-5 text-sm font-semibold text-burgundy">{t("rr.notAvailable")}</p>}
    </div>
  );
}
