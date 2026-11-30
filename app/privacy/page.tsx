import { LegalPage } from "@/components/LegalPage";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("legal.privacy.title") }; }
export default function Privacy() { return <LegalPage page="privacy" sections={7} />; }
