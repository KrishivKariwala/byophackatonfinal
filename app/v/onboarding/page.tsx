import { requirePage } from "@/lib/guard";
import { readDb } from "@/lib/store";
import { StatusPill } from "@/components/bits";
import { ApplicationForm } from "@/components/registration/ApplicationForm";
import { ApplicationPanel } from "@/components/registration/ApplicationPanel";
import { getApplicationView } from "@/lib/applications";
import { resolveOrg } from "@/lib/p2/org";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.vendorOnboarding") };
}

/** A vendor's registration: the questions, where the application stands, and the chat with the admin who verifies it. */
export default async function VendorOnboarding() {
  const me = await requirePage("vendor");
  const { t } = await getT();
  const db = await readDb();
  const org = resolveOrg(db, me);
  if (org && org.role !== "owner")
    return <div className="mx-auto max-w-xl px-4 py-12"><h1 className="page-title">{t("onb.outletProfile")}</h1><p role="status" className="mt-2 text-sm text-muted">{t("onb.ownerOnly", { business: org.vendor.businessName })}</p></div>;
  const v = db.vendors.find((x) => x.ownerId === me.id);
  const o = v ? db.outlets.find((x) => x.vendorId === v.id) : undefined;
  const view = v ? await getApplicationView(me, "vendor", undefined, db) : null;
  const d = v?.details ?? {};
  const form = (
    <ApplicationForm
      kind="vendor"
      locked={v?.status === "Approved"}
      init={{
        businessName: v?.businessName ?? "", contactName: v?.contactName ?? me.name, phone: v?.phone ?? me.phone ?? "", email: v?.email ?? "",
        address: o?.address ?? "", lat: o?.lat, lng: o?.lng, geo: o?.geo, neighbourhood: o?.neighbourhood ?? "", fssaiNumber: v?.fssaiNumber ?? "", operatingHours: v?.operatingHours ?? "", payoutUpi: v?.payoutUpi ?? "",
        documents: v?.documents ?? [], payAtPickup: o?.payAtPickup ?? true, logoUrl: v?.logoUrl,
        businessType: String(d.businessType ?? ""), yearsOperating: d.yearsOperating as number | undefined, outletCount: d.outletCount as number | undefined, staffCount: d.staffCount as number | undefined, dailyCustomers: d.dailyCustomers as number | undefined, monthlySales: String(d.monthlySales ?? ""), fssaiType: String(d.fssaiType ?? ""), tradeLicence: String(d.tradeLicence ?? ""), fssaiExpiry: String(d.fssaiExpiry ?? ""), gstin: String(d.gstin ?? ""), website: String(d.website ?? ""),
        surplusKind: String(d.surplusKind ?? ""), surplusPerDay: d.surplusPerDay as number | undefined, declaration: d.declaration === true,
      }}
    />
  );
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8">
      <div><p className="eyebrow text-burgundy">{t("reg.eyebrow")}</p><h1 className="page-title">{t("onb.vendorTitle")}</h1></div>
      {v && view ? (
        <>
          <p className="flex flex-wrap items-center gap-2 text-sm">{t("onb.appStatus")} <StatusPill status={v.status} /></p>
          <ApplicationPanel kind="vendor" id={v.id} status={v.status} needsInfo={!!v.needsInfo} reason={v.rejectionReason} messages={view.messages} people={view.people} viewerId={me.id} dashboard="/v" />
          <details className="group" open={!!v.needsInfo || v.status === "Rejected"}>
            <summary className="btn-quiet w-fit cursor-pointer list-none">{v.status === "Approved" ? t("reg.showAnswers") : t("reg.editAnswers")}</summary>
            <div className="mt-4">{form}</div>
          </details>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">{t("reg.intro.vendor")}</p>
          {form}
        </>
      )}
    </div>
  );
}
