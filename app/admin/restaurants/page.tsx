import Link from "next/link";
import { FileText, Store } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { readDb } from "@/lib/store";
import { listRequests } from "@/lib/restaurant-requests";
import { RequestStatusChip } from "@/components/restaurant-requests/RequestStatusChip";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("rr.admin.title") }; }

/** Every restaurant request, waiting ones first. */
export default async function AdminRestaurants() {
  const me = await requirePage("admin");
  const { t, fmt } = await getT();
  const db = await readDb();
  const list = await listRequests(me, db);
  const waiting = list.filter((r) => r.status === "Submitted").length, asked = list.filter((r) => r.status === "Needs info").length;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div><h1 className="page-title">{t("rr.admin.title")}</h1><p className="text-sm text-muted">{t("rr.admin.help")}</p></div>
      <p className="text-sm font-bold text-burgundy" role="status">{t("rr.admin.counts", { waiting, asked })}</p>
      {list.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-8 text-center"><Store size={32} className="text-tomato" aria-hidden="true" /><h2 className="editorial text-2xl">{t("rr.admin.emptyTitle")}</h2><p className="text-sm text-muted">{t("rr.admin.emptyBody")}</p></div>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((r) => {
            const vendor = db.vendors.find((v) => v.id === r.vendorId);
            return (
              <li key={r.id} className="card flex flex-col gap-3 p-4">
                <Link href={`/admin/restaurants/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg hover:bg-cream">
                  <div className="min-w-0"><p className="text-lg font-bold">{r.restaurantName} <span className="text-sm font-semibold text-muted">· {r.branch.name}</span></p>
                    <p className="text-xs text-muted">{r.ref} · {vendor?.businessName ?? "—"} · {t("rr.admin.menuPhotos", { menu: r.menu.length, photos: r.photos.length })} · {t("rr.updated", { when: fmt.dateTime(r.updatedAt) })}</p></div>
                  <RequestStatusChip status={r.status} />
                </Link>
                <div className="flex flex-wrap gap-3">
                  <Link href={`/admin/restaurants/${r.id}/report`} className="btn-outline !min-h-[44px] !py-2" data-testid="preview-report"><FileText size={16} aria-hidden="true" />{t("rdoc.preview")}</Link>
                  <Link href={`/admin/restaurants/${r.id}`} className="btn-quiet !min-h-[44px] !py-2">{t("reg.admin.reviewChat")}</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
