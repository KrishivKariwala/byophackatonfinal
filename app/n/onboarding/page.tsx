import { requirePage } from "@/lib/guard";
import { readDb } from "@/lib/store";
import { StatusPill } from "@/components/bits";
import { ApplicationForm } from "@/components/registration/ApplicationForm";
import { ApplicationPanel } from "@/components/registration/ApplicationPanel";
import { getApplicationView } from "@/lib/applications";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.ngoOnboarding") };
}

/** An NGO's registration: the questions, where the application stands, and the chat with the admin who verifies it. */
export default async function NgoOnboarding() {
  const me = await requirePage("ngo");
  const { t } = await getT();
  const db = await readDb();
  const n = db.ngos.find((x) => x.ownerId === me.id);
  const view = n ? await getApplicationView(me, "ngo", undefined, db) : null;
  const d = n?.details ?? {};
  const form = (
    <ApplicationForm
      kind="ngo"
      locked={n?.status === "Approved"}
      init={{
        orgName: n?.orgName ?? "", contactPerson: n?.contactPerson ?? me.name, phone: n?.phone ?? me.phone ?? "", email: n?.email ?? "",
        address: n?.address ?? "", lat: n?.lat, lng: n?.lng, geo: n?.geo, neighbourhood: n?.neighbourhood ?? "", serviceAreaKm: n?.serviceAreaKm ?? 5,
        capacityMeals: n?.capacityMeals ?? "", handlingArrangements: n?.handlingArrangements ?? "", fssaiInfo: n?.fssaiInfo ?? "", registrationDocs: n?.registrationDocs ?? [],
        registrationNumber: n?.registrationNumber ?? "", eightyGNumber: n?.eightyG?.number ?? "", eightyGValidUntil: n?.eightyG?.validUntil ?? "",
        orgType: String(d.orgType ?? ""), yearEstablished: d.yearEstablished as number | undefined, beneficiaries: String(d.beneficiaries ?? ""), volunteers: d.volunteers as number | undefined, peopleServedPerDay: d.peopleServedPerDay as number | undefined, headName: String(d.headName ?? ""), headPhone: String(d.headPhone ?? ""), panNumber: String(d.panNumber ?? ""), darpanId: String(d.darpanId ?? ""), has12A: d.has12A === true, hasFcra: d.hasFcra === true,
        hasVehicle: d.hasVehicle === true, hasColdStorage: d.hasColdStorage === true, website: String(d.website ?? ""), declaration: d.declaration === true,
      }}
    />
  );
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8">
      <div><p className="eyebrow text-burgundy">{t("reg.eyebrow")}</p><h1 className="page-title">{t("onb.ngoTitle")}</h1></div>
      {n && view ? (
        <>
          <p className="flex flex-wrap items-center gap-2 text-sm">{t("onb.status")} <StatusPill status={n.status} /></p>
          <ApplicationPanel kind="ngo" id={n.id} status={n.status} needsInfo={!!n.needsInfo} reason={n.rejectionReason} messages={view.messages} people={view.people} viewerId={me.id} dashboard="/n" />
          <details className="group" open={!!n.needsInfo || n.status === "Rejected"}>
            <summary className="btn-quiet w-fit cursor-pointer list-none">{n.status === "Approved" ? t("reg.showAnswers") : t("reg.editAnswers")}</summary>
            <div className="mt-4">{form}</div>
          </details>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">{t("reg.intro.ngo")}</p>
          {form}
        </>
      )}
    </div>
  );
}
