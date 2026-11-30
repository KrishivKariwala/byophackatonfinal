import { redirect } from "next/navigation";
import { getActor } from "@/lib/session";
import { sweep } from "@/lib/services";
import { now, readDb } from "@/lib/store";
import { closeBlockers, isSharedDemo } from "@/lib/account";
import { otpMode } from "@/lib/otp";
import { getT } from "@/lib/i18n/server";
import { AccountForms } from "./AccountForms";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("title.account") }; }

/** My account: name, sign-in number, closing the account. */
export default async function AccountPage() {
  await sweep();
  const me = await getActor();
  if (!me) redirect("/signin");
  const { t } = await getT();
  const db = await readDb();
  const fixed = me.role === "admin" ? t("acct.admin") : isSharedDemo(me) ? t("acct.shared") : null;
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-6 sm:px-6">
      <div><h1 className="page-title">{t("acct.title")}</h1><p className="text-sm text-muted">{t(`signin.role.${me.role}`)}</p></div>
      {fixed ? (
        <div className="card flex flex-col gap-2 p-5 text-sm" data-testid="account-fixed">
          <p className="font-bold">{me.name}</p>
          {me.phone && <p className="text-muted">{me.phone}</p>}
          <p role="status" className="font-semibold text-burgundy">{fixed}</p>
        </div>
      ) : (
        <AccountForms name={me.name} phone={me.phone ?? ""} email={me.email} role={me.role} demoCode={otpMode() === "demo"} blockers={closeBlockers(db, me, now(db))} />
      )}
      <p className="text-xs text-muted"><a className="underline" href="/privacy">{t("legal.privacy")}</a> · <a className="underline" href="/terms">{t("legal.terms")}</a></p>
    </div>
  );
}
