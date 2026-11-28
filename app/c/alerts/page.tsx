import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { AlertsView } from "@/components/consumer/AlertsView";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("cx.al.title") }; }

/** The customer's alerts: wishes kept on their phone, and the places they follow, checked against what is on offer right now. */
export default async function AlertsPage() {
  const me = await requirePage("customer");
  return <AlertsView uid={me.id} />;
}
