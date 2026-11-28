import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { readDb, now } from "@/lib/store";
import { ListingForm, type FormInit } from "../ListingForm";
import { vendorScope } from "@/lib/p2/scope";
import { cfg } from "@/lib/p2/settings";
import { getT } from "@/lib/i18n/server";
import { statusLabel } from "@/components/i18n-helpers";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.quickList") };
}

export default async function NewListing({ searchParams }: { searchParams: Promise<{ from?: string; outlet?: string; back?: string }> }) {
  const me = await requirePage("vendor");
  const { t } = await getT();
  const db = await readDb();
  const scope = await vendorScope(me);
  const v = scope.ctx?.vendor;
  if (v && !scope.can("listing.write")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="page-title">{t("vform.notRoleTitle")}</h1>
        <p role="alert" className="mt-2 text-sm text-muted">{t("vform.notRoleBody", { role: t(`org.role.${scope.ctx!.role}`).toLowerCase() })}</p>
        <Link href="/v" className="btn-primary mt-4">{t("vform.backToday")}</Link>
      </div>
    );
  }
  if (!v || v.status !== "Approved") {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="page-title">{t("vform.notYetTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t("vform.notYetBody", { status: v ? statusLabel(t, v.status) : t("vform.notStarted") })}</p>
        <Link href="/v/onboarding" className="btn-primary mt-4">{t("vform.goOnboarding")}</Link>
      </div>
    );
  }
  const { from, outlet: outletParam, back } = await searchParams;
  // coming from a restaurant's kitchen: list for that outlet and go back there afterwards (only an own-site kitchen link is accepted)
  const returnTo = back && /^\/v\/kitchen\?outlet=[\w-]+$/.test(back) ? back : undefined;
  const kitchenOutlet = outletParam && scope.outlets.some((o) => o.id === outletParam) ? outletParam : undefined;
  const src = from ? db.listings.find((l) => l.id === from && l.vendorId === v.id && scope.scopeIds.includes(l.outletId)) : undefined;
  const init: FormInit = src
    ? { title: src.title, description: src.description, category: src.category, originalPrice: src.originalPrice, rescuePrice: src.rescuePrice, qty: src.qtyTotal, diet: src.diet, allergens: src.allergens, surpriseBag: src.surpriseBag, storageNote: src.storageNote || "", donateRest: src.donateRest }
    : { title: "", description: "", category: "Bakery", originalPrice: "", rescuePrice: "", qty: 10, diet: "", allergens: [], surpriseBag: false, storageNote: "", donateRest: true, donationOnly: false, riskTag: "" };
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6">
      {returnTo && <Link href={returnTo} className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-tomato">← {t("vform.backKitchen")}</Link>}
      <div>
        <p className="eyebrow text-burgundy">{v.businessName}</p>
        <h1 className="page-title">{src ? t("vform.quickListDup") : t("vform.quickList")}</h1>
      </div>
      <ListingForm mode="create" init={init} templates={db.templates.filter((t) => t.vendorId === v.id)} serverNow={now(db)} outlets={scope.outlets.map((o) => ({ id: o.id, label: o.name ?? o.address }))} defaultOutletId={src?.outletId ?? kitchenOutlet ?? (scope.selected !== "all" ? scope.selected : undefined)} returnTo={returnTo} features={{ autoMarkdown: cfg(db).flags.autoMarkdown, maxDiscountPct: cfg(db).maxDiscountPct, priorityOptions: cfg(db).flags.priorityWindow ? cfg(db).priorityOptions : [] }} />
    </div>
  );
}
