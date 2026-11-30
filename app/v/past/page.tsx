import Link from "next/link";
import { History } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { readDb, now } from "@/lib/store";
import { getT } from "@/lib/i18n/server";
import { vendorScope } from "@/lib/p2/scope";
import { OutletSwitcher } from "@/components/p2";
import { StatusPill, DietTag, Price } from "@/components/bits";
import { ListingMenu } from "@/components/ListingMenu";
import { AutoRefresh } from "@/components/AutoRefresh";
import { PAST_FILTERS, pastListings, parsePastFilter, parsePastRange, type PastFilter } from "@/lib/vendor-today";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("vlist.title") };
}

/** Past listings: everything that is not live any more (ended, sold out, paused, cancelled), with what sold, what was collected and what went to a charity. Live ones are on Today. */
export default async function PastListings({ searchParams }: { searchParams: Promise<{ status?: string; range?: string; page?: string }> }) {
  const me = await requirePage("vendor");
  const { t, fmt } = await getT();
  const sp = await searchParams;
  const scope = await vendorScope(me);
  const v = scope.ctx?.vendor;
  if (!v || !scope.ctx) return <div className="mx-auto max-w-xl px-4 py-12 text-center"><h1 className="page-title">{t("vlist.title")}</h1><p className="mt-2 text-sm text-muted">{t("vdash.completeOnb")}</p><Link href="/v/onboarding" className="btn-primary mt-6">{t("vdash.startOnb")}</Link></div>;
  const db = await readDb();
  const n = now(db);
  const filter = parsePastFilter(sp.status), range = parsePastRange(sp.range);
  const p = pastListings(db, v.id, (id) => scope.scopeIds.includes(id), n, { filter, range, page: Number(sp.page) || 1 });
  const approved = v.status === "Approved", canList = scope.can("listing.write"), multi = scope.outlets.length > 1;
  const outletLabel = (id: string) => { const o = scope.outlets.find((x) => x.id === id); return o ? (o.name ?? o.address) : ""; };
  const href = (o: { status?: PastFilter; range?: string | number; page?: number }) => {
    const q = new URLSearchParams();
    const st = o.status ?? filter, rg = String(o.range ?? (range === 0 ? "all" : range));
    if (st !== "all") q.set("status", st); if (rg !== "30") q.set("range", rg); if (o.page && o.page > 1) q.set("page", String(o.page));
    const s = q.toString(); return `/v/past${s ? "?" + s : ""}`;
  };
  const chip = (on: boolean) => `btn !min-h-[44px] ${on ? "bg-tomato text-white" : "border-2 border-line bg-white text-burgundy"}`;
  const day = (iso: string) => fmt.dateTime(iso);
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <AutoRefresh seconds={60} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-burgundy">{v.businessName}</p>
          <h1 className="page-title">{t("vlist.title")}</h1>
          <p className="text-sm text-muted">{t("vlist.intro")} <Link href="/v" className="font-semibold text-tomato underline">{t("vlist.back")}</Link></p>
        </div>
        <OutletSwitcher selected={scope.selected} outlets={scope.outlets.map((o) => ({ id: o.id, label: o.name ?? o.address }))} />
      </div>

      <nav aria-label={t("vlist.filterStatus")} className="flex flex-wrap gap-1.5">
        {PAST_FILTERS.map((f) => (
          <Link key={f} href={href({ status: f, page: 1 })} aria-current={f === filter ? "page" : undefined} className={chip(f === filter)}>{t(`vlist.f.${f}`)} <span className="text-xs opacity-80">{p.counts[f]}</span></Link>
        ))}
      </nav>
      <nav aria-label={t("vlist.filterRange")} className="flex flex-wrap gap-1.5">
        {([7, 30, 90, 0] as const).map((r) => (
          <Link key={r} href={href({ range: r === 0 ? "all" : r, page: 1 })} aria-current={r === range ? "page" : undefined} className={chip(r === range)}>{r === 0 ? t("vlist.r.all") : t("vanalytics.days", { n: r })}</Link>
        ))}
      </nav>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t("vlist.summary")}>
        {[[t("vlist.sum.listings"), p.total, "listings"], [t("vlist.sum.sold"), p.totals.sold, "sold"], [t("vlist.sum.collected"), `₹${p.totals.collected}`, "collected"], [t("vlist.sum.donated"), p.totals.donated, "donated"]].map(([k, val, id]) => (
          <div key={id as string} className="card p-4" data-testid={`past-${id}`}><p className="text-xs font-semibold text-muted">{k}</p><p className="stat-num">{val}</p></div>
        ))}
      </section>

      {p.total === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-8 text-center"><History size={32} className="text-tomato" aria-hidden="true" /><h2 className="editorial text-2xl">{t("vlist.emptyTitle")}</h2><p className="text-sm text-muted">{t("vlist.empty")}</p></div>
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {p.rows.map(({ listing: l, sold, collected, missed, donated }) => (
              <li key={l.id} className="card flex flex-col gap-2 p-4 text-sm" data-testid="past-row">
                <div className="flex items-start justify-between gap-2"><b className="text-base">{l.title}</b><StatusPill status={l.status} /></div>
                {multi && <p className="text-xs text-muted">{outletLabel(l.outletId)}</p>}
                <div className="flex flex-wrap items-center gap-2"><DietTag diet={l.diet} />{l.donationOnly && <span className="chip bg-cream text-burgundy">{t("vform.donationOnly")}</span>}</div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
                  <div><dt className="text-xs text-muted">{t("vlist.col.ended")}</dt><dd>{day(l.windowEnd)}</dd></div>
                  <div><dt className="mb-0.5 text-xs text-muted">{t("vdash.col.price")}</dt><dd>{l.donationOnly ? "—" : <Price original={l.originalPrice} rescue={l.rescuePrice} />}</dd></div>
                  <div><dt className="text-xs text-muted">{t("vlist.col.sold")}</dt><dd>{sold} <span className="text-xs text-muted">/ {l.qtyTotal}</span></dd></div>
                  <div><dt className="text-xs text-muted">{t("vlist.col.collected")}</dt><dd>₹{collected}</dd></div>
                  <div><dt className="text-xs text-muted">{t("vlist.col.donated")}</dt><dd>{donated}</dd></div>
                  <div><dt className="text-xs text-muted">{t("vlist.col.missed")}</dt><dd>{missed}</dd></div>
                </dl>
                {approved && canList && <div className="flex items-start gap-2 pt-1"><Link href={`/v/new?from=${l.id}`} className="btn-outline !min-h-[44px] !py-2">{t("vdash.duplicate")}</Link><ListingMenu listingId={l.id} title={l.title} status={l.status} /></div>}
              </li>
            ))}
          </ul>
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">{t("vlist.title")}</caption>
              <thead className="border-b border-line text-xs uppercase text-muted"><tr><th className="p-3">{t("vdash.col.listing")}</th><th className="p-3">{t("vdash.col.status")}</th><th className="p-3">{t("vlist.col.ended")}</th><th className="p-3">{t("vdash.col.price")}</th><th className="p-3">{t("vlist.col.sold")}</th><th className="p-3">{t("vlist.col.collected")}</th><th className="p-3">{t("vlist.col.donated")}</th><th className="p-3">{t("vlist.col.missed")}</th><th className="p-3">{t("vdash.col.actions")}</th></tr></thead>
              <tbody>
                {p.rows.map(({ listing: l, sold, collected, missed, donated }) => (
                  <tr key={l.id} className="border-b border-line/60 align-top" data-testid="past-row">
                    <td className="p-3"><b>{l.title}</b>{multi && <p className="text-xs text-muted">{outletLabel(l.outletId)}</p>}<div className="mt-1 flex flex-wrap items-center gap-1.5"><DietTag diet={l.diet} />{l.donationOnly && <span className="chip bg-cream text-burgundy">{t("vform.donationOnly")}</span>}</div></td>
                    <td className="p-3"><StatusPill status={l.status} /></td>
                    <td className="p-3 whitespace-nowrap">{day(l.windowEnd)}</td>
                    <td className="p-3">{l.donationOnly ? "—" : <Price original={l.originalPrice} rescue={l.rescuePrice} />}</td>
                    <td className="p-3">{sold} <span className="text-xs text-muted">/ {l.qtyTotal}</span></td>
                    <td className="p-3">₹{collected}</td>
                    <td className="p-3">{donated}</td>
                    <td className="p-3">{missed}</td>
                    <td className="p-3">{approved && canList && <div className="flex items-start gap-2"><Link href={`/v/new?from=${l.id}`} className="btn-outline !min-h-[44px] !py-2">{t("vdash.duplicate")}</Link><ListingMenu listingId={l.id} title={l.title} status={l.status} /></div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {p.pages > 1 && (
            <nav aria-label={t("vlist.pages")} className="flex items-center justify-between gap-3">
              {p.page > 1 ? <Link href={href({ page: p.page - 1 })} className="btn-outline">{t("vlist.prev")}</Link> : <span />}
              <span className="text-sm font-semibold text-muted">{t("vlist.page", { n: p.page, m: p.pages })}</span>
              {p.page < p.pages ? <Link href={href({ page: p.page + 1 })} className="btn-outline">{t("vlist.next")}</Link> : <span />}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
