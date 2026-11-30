import Link from "next/link";
import { BellRing, ChevronRight, HeartHandshake, Gift, Heart, Stamp, Settings2 } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { isFlagOn } from "@/lib/p2/platform";
import { SignOutButton } from "./SignOutButton";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("cx.tab.you") }; }

/** The customer's own corner: who they are and the places that are about them, one tap each. */
export default async function YouPage() {
  const me = await requirePage("customer");
  const { t } = await getT();
  const rows = [
    { href: "/c/alerts", Icon: BellRing, label: t("cx.al.title"), sub: t("cx.you.alertsSub") },
    { href: "/c/passport", Icon: Stamp, label: t("cx.pp.title"), sub: t("cx.you.passportSub") },
    { href: "/c/impact", Icon: HeartHandshake, label: t("nav.myImpact"), sub: t("cx.you.impactSub") },
    { href: "/c/following", Icon: Heart, label: t("nav.following"), sub: t("cx.you.followingSub") },
    ...(isFlagOn("referrals") ? [{ href: "/c/referrals", Icon: Gift, label: t("nav.referrals"), sub: t("cx.you.referralsSub") }] : []),
    { href: "/account", Icon: Settings2, label: t("acct.title"), sub: t("acct.youSub") },
  ];
  return (
    <div className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <h1 className="page-title">{me.name.split(" (")[0]}</h1>
      {me.phone && <p className="text-sm text-muted">{me.phone}</p>}
      <ul className="mt-5 flex flex-col gap-2">
        {rows.map(({ href, Icon, label, sub }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-line bg-white px-4 hover:shadow-md">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cream text-burgundy"><Icon size={20} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><b className="block text-sm text-ink">{label}</b><span className="block truncate text-xs text-muted">{sub}</span></span>
              <ChevronRight size={18} aria-hidden="true" className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <SignOutButton />
    </div>
  );
}
