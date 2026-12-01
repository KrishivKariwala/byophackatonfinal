import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { now as clockNow, readDb } from "@/lib/store";
import { getRequestView } from "@/lib/restaurant-requests";
import { restaurantChecks, restaurantReportRef } from "@/lib/restaurant-request-checks";
import { missingUploads } from "@/lib/uploads";
import { DecisionPanel } from "@/components/restaurant-requests/DecisionPanel";
import { hoodLabel } from "@/components/i18n-helpers";
import { PrintButton } from "@/app/admin/approvals/[kind]/[id]/report/PrintButton";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();
  return { title: `${t("rdoc.title")} ${restaurantReportRef((await params).id)}` }; // (also the file name "Save as PDF" suggests)
}

const MARK = { ok: CheckCircle2, warn: AlertTriangle, bad: XCircle } as const;
const TONE = { ok: "text-veg", warn: "text-burgundy", bad: "text-tomato" } as const;
const isImage = (u: string) => /^\/api\/uploads\/.+\.(jpg|png|webp)$/i.test(u);

/**
 * The report on one "Add a restaurant" request, laid out like the registration report: what was sent, what the app could check, the certificate and photos,
 * the menu, the history and the decision (with boxes to sign while it is open). "Save as PDF" prints only the document.
 */
export default async function RestaurantReport({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePage("admin");
  const { id } = await params;
  const db = await readDb();
  const view = await getRequestView(me, id, db).catch(() => null);
  if (!view) notFound();
  const { t, fmt } = await getT();
  const r = view.request, vendor = db.vendors.find((v) => v.id === r.vendorId);
  const docs = r.documents ?? [], files = [...docs, ...r.photos, ...(r.theme.logoUrl ? [r.theme.logoUrl] : [])];
  const gone = new Set(await missingUploads(files));
  const checks = restaurantChecks(db, r, clockNow(db), gone);
  const open = r.status === "Submitted" || r.status === "Needs info";
  const state = r.status === "Submitted" ? "Waiting" : r.status === "Needs info" ? "NeedsInfo" : r.status;
  const submitted = view.messages.filter((m) => m.kind === "submitted" || m.kind === "resubmitted").at(-1)?.at ?? r.createdAt;
  const passed = checks.checks.length - checks.bad - checks.warn;
  let part = 0;
  const heading = (title: string, hid: string) => <h2 id={hid} className="rd-h2"><span>{++part}.</span> {title}</h2>;
  const answers = (hid: string, title: string, rows: [string, string | undefined][]) => (
    <section aria-labelledby={hid}>
      {heading(title, hid)}
      <table className="rd-table rd-answers"><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{t(k).replace(/\s*\*$/, "")}</th><td className={v ? "" : "rd-none"}>{v || t("rdoc.notGiven")}</td></tr>)}</tbody></table>
    </section>
  );

  return (
    <div className="report-page mx-auto flex max-w-4xl flex-col gap-4 px-3 py-5 sm:px-6" data-report>
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/restaurants/${r.id}`} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rdoc.back")}</Link>
        <PrintButton label={t("rdoc.pdf")} />
      </div>

      <article className="report-sheet" aria-labelledby="rd-title" data-testid="report-sheet">
        <header className="rd-letterhead">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/save-a-plate-logo-cropped.png" alt="" width={76} height={61} />
            <div><p className="rd-brand">Save a Plate</p><p className="rd-small">{t("rdoc.platform")}</p></div>
          </div>
          <div className="text-right"><p className="rd-small">{t("rdoc.ref")}</p><p className="rd-ref">{restaurantReportRef(r.id)}</p><p className="rd-small">{t("rdoc.confidential")}</p></div>
        </header>

        <h1 id="rd-title" className="rd-title">{t("rdoc.title")}</h1>
        <p className="rd-name">{r.restaurantName} · {r.branch.name}</p>

        <table className="rd-meta">
          <tbody>
            <tr><th scope="row">{t("rdoc.type")}</th><td>{t("rdoc.typeRestaurant")}</td><th scope="row">{t("rdoc.status")}</th><td><b>{t(`rdoc.state.${state}`)}</b></td></tr>
            <tr><th scope="row">{t("rdoc.submitted")}</th><td>{fmt.dateTime(submitted)}</td><th scope="row">{t("rdoc.prepared")}</th><td>{fmt.dateTime(new Date(clockNow(db)).toISOString())}</td></tr>
          </tbody>
        </table>

        <section className={`rd-verdict rd-verdict-${checks.verdict}`} aria-label={t("rdoc.assessment")}>
          <p className="rd-verdict-title">{checks.verdict === "problems" ? t("chk.verdict.problems", { bad: checks.bad, warn: checks.warn }) : checks.verdict === "check" ? t("chk.verdict.check", { warn: checks.warn }) : t("chk.verdict.ready")}</p>
          <p className="rd-small">{t("rdoc.counts", { passed, warn: checks.warn, bad: checks.bad })}</p>
        </section>

        <section aria-labelledby="rd-checks">
          {heading(t("chk.title"), "rd-checks")}
          <table className="rd-table">
            <thead><tr><th scope="col" className="w-[110px]">{t("rdoc.result")}</th><th scope="col">{t("rdoc.finding")}</th></tr></thead>
            <tbody>{checks.checks.map((c, i) => {
              const Icon = MARK[c.level];
              const vars = { ...(c.vars ?? {}) } as Record<string, string | number>;
              if (c.id === "dup" && vars.what) vars.what = t(`chk.what.${vars.what}`);
              if (vars.area) vars.area = hoodLabel(t, String(vars.area));
              if (vars.named) vars.named = String(vars.named).split(", ").map((h) => hoodLabel(t, h)).join(", ");
              return <tr key={`${c.id}-${i}`}><td><span className={`inline-flex items-center gap-1.5 font-bold ${TONE[c.level]}`}><Icon size={15} aria-hidden="true" />{t(`chk.level.${c.level}`)}</span></td><td>{t(`chk.${c.id}.${c.level}`, vars)}</td></tr>;
            })}</tbody>
          </table>
        </section>

        {answers("rd-org", t("rdoc.sec.business"), [["rr.f.restaurantName", r.restaurantName], ["rr.f.cuisine", r.cuisine], ["rr.f.tagline", r.tagline], ["rdoc.account", vendor?.businessName]])}
        {answers("rd-where", t("rdoc.sec.location"), [["rr.f.branch", r.branch.name], ["rr.f.address", r.branch.address], ["rr.f.area", hoodLabel(t, r.branch.neighbourhood)], ["rr.f.hours", r.branch.hours]])}
        {answers("rd-people", t("rdoc.sec.people"), [["rr.f.contactName", r.contact.name], ["rr.f.phone", r.contact.phone], ["rr.f.email", r.contact.email], ["rr.f.bestTime", r.contact.bestTime]])}
        {answers("rd-licence", t("rdoc.sec.licence"), [["onb.f.fssaiNumber", r.licence?.fssaiNumber], ["reg.f.fssaiExpiry", r.licence?.fssaiExpiry], ["reg.f.gstin", r.licence?.gstin]])}

        <section aria-labelledby="rd-docs">
          {heading(t("reg.admin.documents"), "rd-docs")}
          {files.length === 0 ? <p className="rd-none">{t("admin.noDocsAttached")}</p> : (
            <table className="rd-table">
              <thead><tr><th scope="col" className="w-[46px]">#</th><th scope="col">{t("rdoc.document")}</th><th scope="col">{t("rdoc.docType")}</th><th scope="col">{t("rdoc.docState")}</th></tr></thead>
              <tbody>{files.map((d, i) => {
                const name = i < docs.length ? t("reg.f.licenceFile") : d === r.theme.logoUrl ? t("onb.logo") : t("rr.photoN", { n: i - docs.length + 1 });
                return <tr key={d}><td>{i + 1}</td><td>{gone.has(d) ? name : <a className="font-semibold text-tomato underline" href={d} target="_blank" rel="noreferrer">{name}</a>}</td><td>{/\.pdf$/i.test(d) ? "PDF" : t("rdoc.image")}</td>
                  <td className={gone.has(d) ? "font-bold text-tomato" : ""}>{gone.has(d) ? t("rdoc.docMissing") : t("rdoc.docAttached")}</td></tr>;
              })}</tbody>
            </table>
          )}
          <div className="rd-pictures">{files.filter((d) => isImage(d) && !gone.has(d)).map((d) => (
            // eslint-disable-next-line @next/next/no-img-element
            <figure key={d}><img src={d} alt={t("admin.docAlt")} /><figcaption>{t("rdoc.docN", { n: files.indexOf(d) + 1 })}</figcaption></figure>
          ))}</div>
        </section>

        {r.menu.length > 0 && (
          <section aria-labelledby="rd-menu">
            {heading(t("rr.sec.menu"), "rd-menu")}
            <table className="rd-table"><tbody>{r.menu.map((m, i) => <tr key={i}><td>{m.name}</td><td>{t(m.veg ? "kitchen.veg" : "kitchen.nonveg")}</td><td className="w-[90px] text-right">₹{m.price}</td></tr>)}</tbody></table>
          </section>
        )}

        <section aria-labelledby="rd-declare">
          {heading(t("reg.sec.declare"), "rd-declare")}
          <p className="rd-declare">{r.declared ? <CheckCircle2 size={16} className="text-veg" aria-hidden="true" /> : <XCircle size={16} className="text-tomato" aria-hidden="true" />}<span>{r.declared ? t("reg.declareVendor") : t("rdoc.notDeclared")}</span></p>
        </section>

        <section aria-labelledby="rd-history">
          {heading(t("rdoc.history"), "rd-history")}
          <table className="rd-table">
            <thead><tr><th scope="col" className="w-[150px]">{t("rdoc.when")}</th><th scope="col" className="w-[150px]">{t("rdoc.who")}</th><th scope="col">{t("rdoc.what")}</th></tr></thead>
            <tbody>{view.messages.map((m) => (
              <tr key={m.id}><td>{fmt.dateTime(m.at)}</td><td>{view.people[m.authorId]}</td><td>{m.kind !== "message" && <b>{t(`rdoc.event.${m.kind}`)}</b>}{m.kind !== "message" && m.text ? ": " : ""}{m.text}{m.attachments.length > 0 && <span className="rd-small"> · {t("rdoc.attachments", { n: m.attachments.length })}</span>}</td></tr>
            ))}</tbody>
          </table>
        </section>

        <section aria-labelledby="rd-decision" className="rd-decision">
          {heading(t("rdoc.decision"), "rd-decision")}
          {!open && r.decidedAt ? (
            <table className="rd-table rd-answers"><tbody>
              <tr><th scope="row">{t("rdoc.decision")}</th><td><b>{t(`rdoc.state.${state}`)}</b></td></tr>
              <tr><th scope="row">{t("rdoc.reviewer")}</th><td>{view.people[r.decidedBy ?? ""] ?? db.profiles.find((p) => p.id === r.decidedBy)?.name.split(" (")[0]}</td></tr>
              <tr><th scope="row">{t("rdoc.when")}</th><td>{fmt.dateTime(r.decidedAt)}</td></tr>
              {r.decisionNote && <tr><th scope="row">{t("rdoc.note")}</th><td>{r.decisionNote}</td></tr>}
            </tbody></table>
          ) : (
            <>
              <p className="rd-boxes"><span>{t("rdoc.boxApprove")}</span><span>{t("rdoc.boxMore")}</span><span>{t("rdoc.boxReject")}</span></p>
              <div className="rd-lines"><p>{t("rdoc.reviewer")}</p><p>{t("rdoc.signature")}</p><p>{t("rdoc.date")}</p></div>
            </>
          )}
        </section>

        <footer className="rd-footer">{t("rdoc.footer")}</footer>
      </article>

      {open && <div className="no-print"><DecisionPanel id={r.id} problems={checks.bad} /></div>}
    </div>
  );
}
