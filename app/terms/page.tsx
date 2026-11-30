import { LegalPage } from "@/components/LegalPage";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("legal.terms.title") }; }
export default function Terms() { return <LegalPage page="terms" sections={6} />; }
