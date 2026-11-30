import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { localizeError } from "@/lib/api";
import { cfg } from "@/lib/p2/settings";
import { readDb } from "@/lib/store";
import { distributionHistory } from "@/lib/p2/distribution";
import { DistributionForm } from "@/components/p2-charity";
import { AutoRefresh } from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("ndist.title") };
}

/** The charity's own record of how donated food was used: every distribution it logged, what is still to log, and the totals. It reads the database each time, so a log filed a moment ago is already here. */
export default async function DistributionLog({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  const me = await requirePage("ngo");
  if (!cfg(await readDb()).flags.distributionLog) notFound();
  const { t, fmt } = await getT();
  const sp = await searchParams;
  const ok = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const from = ok(sp.from), to = ok(sp.to);
  let h: Awaited<ReturnType<typeof distributionHistory>> | null = null;
  let denied: string | null = null;
  try { h = await distributionHistory(me, { from, to }); } catch (e) { denied = await localizeError(e); }
  const q = new URLSearchParams(); if (from) q.set("from", from); if (to) q.set("to", to);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6">
      <AutoRefresh seconds={60} />
      <div>
        <h1 className="page-title">{t("ndist.title")}</h1>
        <p className="text-sm text-muted">{t("ndist.intro")}</p>
      </div>
      {denied || !h ? <p role="status" className="card p-6 text-sm text-muted">{denied}</p> : (
        <>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t("ndist.summary")}>
            {[[t("ndist.sum.logged"), h.totals.logged, "logged"], [t("ndist.sum.servings"), h.totals.servings, "servings"], [t("ndist.sum.people"), h.totals.people, "people"], [t("ndist.sum.places"), h.totals.places, "places"]].map(([k, v, id]) => (
              <div key={id as string} className="card p-4" data-testid={`dist-${id}`}><p className="text-xs font-semibold text-muted">{k}</p><p className="stat-num">{v}</p></div>
            ))}
          </section>

          <form method="get" action="/n/distribution" className="card flex flex-wrap items-end gap-3 p-4" aria-label={t("ndist.filter")}>
            <label className="label">{t("rcpt.from")}<input type="date" name="from" defaultValue={from} className="input" /></label>
            <label className="label">{t("rcpt.to")}<input type="date" name="to" defaultValue={to} className="input" /></label>
            <button className="btn-outline !min-h-[44px]">{t("rcpt.apply")}</button>
            {(from || to) && <Link href="/n/distribution" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-tomato underline">{t("ndist.clear")}</Link>}
            <a href={`/api/ngo/distribution/export${q.toString() ? "?" + q.toString() : ""}`} className="btn-primary ml-auto !min-h-[44px]" download>{t("ndist.export")}</a>
          </form>

          {h.pending.length > 0 && (
            <section aria-labelledby="pend-h" className="rounded-3xl border-2 border-peach bg-cream/60 p-4">
              <h2 id="pend-h" className="editorial text-2xl">{t("ndist.pending")} ({h.pending.length})</h2>
              <p className="mb-3 text-sm text-muted">{t("ndist.pendingHelp")}</p>
              <ul className="grid gap-3 md:grid-cols-2">
                {h.pending.map((p) => (
                  <li key={p.batchId} className="card flex flex-col gap-1 p-4 text-sm" data-testid="dist-pending">
                    <b>{p.ref} · {p.qty} × {p.item}</b>
                    <span className="text-muted">{p.restaurant} · {t("ngo.collected", { when: fmt.dateTime(p.collectedAt) })}</span>
                    <DistributionForm batchId={p.batchId} defaultServings={p.qty} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="log-h">
            <h2 id="log-h" className="editorial mb-3 text-3xl">{t("ndist.history")}</h2>
            {h.rows.length === 0 ? (
              <p className="card p-6 text-sm text-muted">{from || to ? t("ndist.emptyRange") : t("ndist.empty")}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {h.rows.map((r) => (
                  <li key={r.id} className="card flex flex-col gap-2 p-4 text-sm" data-testid="dist-row">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <b className="text-base">{r.ref} · {r.qty} × {r.item}</b>
                      <span className="text-xs font-semibold text-muted">{t("ndist.loggedOn", { when: fmt.dateTime(r.loggedAt) })}</span>
                    </div>
                    <span className="text-muted">{r.restaurant} · {t("ngo.collected", { when: fmt.dateTime(r.collectedAt) })}</span>
                    <dl className="grid grid-cols-3 gap-3">
                      <div><dt className="text-xs text-muted">{t("ndist.sum.servings")}</dt><dd className="stat-num !text-2xl">{r.servings}</dd></div>
                      <div><dt className="text-xs text-muted">{t("ndist.sum.people")}</dt><dd className="stat-num !text-2xl">{r.beneficiaries}</dd></div>
                      <div><dt className="text-xs text-muted">{t("ndist.place")}</dt><dd className="font-semibold">{r.centreName}</dd></div>
                    </dl>
                    {r.notes && <p className="rounded-lg bg-cream p-2 text-xs text-burgundy">{r.notes}</p>}
                    {r.photoUrls.length > 0 && <p className="flex flex-wrap gap-3 text-xs">{r.photoUrls.map((u, i) => (<a key={u} href={u} target="_blank" rel="noreferrer" className="font-semibold underline">{t("ndist.photo", { n: i + 1 })}</a>))}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
