import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { now as clockNow, readDb } from "@/lib/store";
import { getApplicationView } from "@/lib/applications";
import { applicationChecks } from "@/lib/application-checks";
import { missingUploads } from "@/lib/uploads";
import { ngoSections, reportRef, vendorSections, type ReportValue } from "@/lib/application-report";
import { ApplicationDecision } from "@/components/registration/ApplicationDecision";
import { hoodLabel } from "@/components/i18n-helpers";
import type { Ngo, Vendor } from "@/lib/types";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { t } = await getT();
  const { kind, id } = await params;
  return { title: `${t("rdoc.title")} ${kind === "ngo" || kind === "vendor" ? reportRef(kind, id) : ""}` }; // (also the file name "Save as PDF" suggests)
}

const MARK = { ok: CheckCircle2, warn: AlertTriangle, bad: XCircle } as const;
const TONE = { ok: "text-veg", warn: "text-burgundy", bad: "text-tomato" } as const;
const isImage = (u: string) => /^\/api\/uploads\/.+\.(jpg|png|webp)$/i.test(u);
const isPdf = (u: string) => /\.pdf$/i.test(u);

/**
 * The registration report: everything an applicant sent, what the app could check, the documents and the history, laid out as a formal document the admin
 * reads before deciding. "Save as PDF" prints only the document; the decision buttons under it are for the screen.
 */
export default async function ApplicationReport({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const me = await requirePage("admin");
  const { kind, id } = await params;
  if (kind !== "vendor" && kind !== "ngo") notFound();
  const db = await readDb();
  const view = await getApplicationView(me, kind, id, db).catch(() => null);
  if (!view) notFound();
  const { t, fmt } = await getT();
  const r = view.record;
  const v = kind === "vendor" ? (r as Vendor) : undefined, n = kind === "ngo" ? (r as Ngo) : undefined;
  const outlet = v ? db.outlets.find((o) => o.vendorId === v.id) : undefined;
  const docs = [...(v ? v.documents : n!.registrationDocs), ...(v?.logoUrl ? [v.logoUrl] : [])];
  const gone = new Set(await missingUploads(docs));
  const checks = applicationChecks(db, kind, r, clockNow(db), gone);
  const hood = v ? outlet?.neighbourhood : n!.neighbourhood;
  const areaValue: ReportValue = hood ? { kind: "text", text: hoodLabel(t, hood) } : { kind: "none" };
  const sections = v ? vendorSections(v, outlet, areaValue) : ngoSections(n!, areaValue);
  const show = (x: ReportValue) => x.kind === "text" ? x.text : x.kind === "key" ? t(x.key) : x.kind === "number" ? fmt.number(x.n) : x.kind === "yes" ? t(x.yes ? "reg.yes" : "reg.no") : t("rdoc.notGiven");
  const label = (key: string) => t(key).replace(/\s*\*$/, "");
  const state = r.status === "Pending" ? (r.needsInfo ? "NeedsInfo" : "Waiting") : r.status;
  const submitted = view.messages.filter((m) => m.type === "submitted" || m.type === "resubmitted").at(-1)?.at ?? r.createdAt;
  const decision = view.messages.filter((m) => m.type === "approved" || m.type === "rejected").at(-1);
  const passed = checks.checks.length - checks.bad - checks.warn;
  const declared = r.details?.declaration === true;
  let part = 0;
  const heading = (title: string, hid: string) => <h2 id={hid} className="rd-h2"><span>{++part}.</span> {title}</h2>;

  return (
    <div className="report-page mx-auto flex max-w-4xl flex-col gap-4 px-3 py-5 sm:px-6" data-report>
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/approvals/${kind}/${id}`} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-tomato"><ArrowLeft size={16} aria-hidden="true" />{t("rdoc.back")}</Link>
        <PrintButton label={t("rdoc.pdf")} />
      </div>

      <article className="report-sheet" aria-labelledby="rd-title" data-testid="report-sheet">
        <header className="rd-letterhead">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/save-a-plate-logo-cropped.png" alt="" width={76} height={61} />
            <div><p className="rd-brand">Save a Plate</p><p className="rd-small">{t("rdoc.platform")}</p></div>
          </div>
          <div className="text-right"><p className="rd-small">{t("rdoc.ref")}</p><p className="rd-ref">{reportRef(kind, id)}</p><p className="rd-small">{t("rdoc.confidential")}</p></div>
        </header>

        <h1 id="rd-title" className="rd-title">{t("rdoc.title")}</h1>
        <p className="rd-name">{view.name}</p>

        <table className="rd-meta">
          <tbody>
            <tr><th scope="row">{t("rdoc.type")}</th><td>{t(`signin.role.${kind}`)}</td><th scope="row">{t("rdoc.status")}</th><td><b>{t(`rdoc.state.${state}`)}</b></td></tr>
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
              if (c.id === "place" && vars.how) vars.how = t(`chk.how.${vars.how}`);
              if (vars.area) vars.area = hoodLabel(t, String(vars.area));
              if (vars.named) vars.named = String(vars.named).split(", ").map((h) => hoodLabel(t, h)).join(", ");
              return <tr key={`${c.id}-${i}`}><td><span className={`inline-flex items-center gap-1.5 font-bold ${TONE[c.level]}`}><Icon size={15} aria-hidden="true" />{t(`chk.level.${c.level}`)}</span></td><td>{t(`chk.${c.id}.${c.level}`, vars)}</td></tr>;
            })}</tbody>
          </table>
        </section>

        {sections.map((s) => (
          <section key={s.id} aria-labelledby={`rd-${s.id}`}>
            {heading(t(s.title), `rd-${s.id}`)}
            <table className="rd-table rd-answers"><tbody>{s.rows.map((x) => <tr key={x.label}><th scope="row">{label(x.label)}</th><td className={x.value.kind === "none" ? "rd-none" : ""}>{show(x.value)}</td></tr>)}</tbody></table>
          </section>
        ))}

        <section aria-labelledby="rd-docs">
          {heading(t("reg.admin.documents"), "rd-docs")}
          {docs.length === 0 ? <p className="rd-none">{t("admin.noDocsAttached")}</p> : (
            <table className="rd-table">
              <thead><tr><th scope="col" className="w-[46px]">#</th><th scope="col">{t("rdoc.document")}</th><th scope="col">{t("rdoc.docType")}</th><th scope="col">{t("rdoc.docState")}</th></tr></thead>
              <tbody>{docs.map((d, i) => (
                <tr key={d}><td>{i + 1}</td>
                  <td>{d.startsWith("/api/uploads/") && !gone.has(d) ? <a className="font-semibold text-tomato underline" href={d} target="_blank" rel="noreferrer">{d === v?.logoUrl ? t("onb.logo") : t("rdoc.docN", { n: i + 1 })}</a> : d.startsWith("/api/uploads/") ? t("rdoc.docN", { n: i + 1 }) : d}</td>
                  <td>{isPdf(d) ? "PDF" : t("rdoc.image")}</td>
                  <td className={gone.has(d) ? "font-bold text-tomato" : ""}>{gone.has(d) ? t("rdoc.docMissing") : d.startsWith("/api/uploads/") ? t("rdoc.docAttached") : t("admin.demoRecord")}</td></tr>
              ))}</tbody>
            </table>
          )}
          <div className="rd-pictures">{docs.filter((d) => isImage(d) && !gone.has(d)).map((d) => (
            // eslint-disable-next-line @next/next/no-img-element
            <figure key={d}><img src={d} alt={t("admin.docAlt")} /><figcaption>{d === v?.logoUrl ? t("onb.logo") : t("rdoc.docN", { n: docs.indexOf(d) + 1 })}</figcaption></figure>
          ))}</div>
        </section>

        <section aria-labelledby="rd-declare">
          {heading(t("reg.sec.declare"), "rd-declare")}
          <p className="rd-declare">{declared ? <CheckCircle2 size={16} className="text-veg" aria-hidden="true" /> : <XCircle size={16} className="text-tomato" aria-hidden="true" />}<span>{declared ? t(kind === "vendor" ? "reg.declareVendor" : "reg.declareNgo") : t("rdoc.notDeclared")}</span></p>
        </section>

        <section aria-labelledby="rd-history">
          {heading(t("rdoc.history"), "rd-history")}
          {view.messages.length === 0 ? <p className="rd-none">{t("rdoc.noHistory")}</p> : (
            <table className="rd-table">
              <thead><tr><th scope="col" className="w-[150px]">{t("rdoc.when")}</th><th scope="col" className="w-[150px]">{t("rdoc.who")}</th><th scope="col">{t("rdoc.what")}</th></tr></thead>
              <tbody>{view.messages.map((m) => (
                <tr key={m.id}><td>{fmt.dateTime(m.at)}</td><td>{(view.people[m.authorId] ?? t(`reg.role.${m.authorRole}`)).split(" (")[0]}</td>
                  <td>{m.type !== "message" && <b>{t(`reg.event.${m.type}`)}</b>}{m.type !== "message" && m.text ? ": " : ""}{m.text}{m.attachments.length > 0 && <span className="rd-small"> · {t("rdoc.attachments", { n: m.attachments.length })}</span>}</td></tr>
              ))}</tbody>
            </table>
          )}
        </section>

        <section aria-labelledby="rd-decision" className="rd-decision">
          {heading(t("rdoc.decision"), "rd-decision")}
          {decision && (r.status === "Approved" || r.status === "Rejected") ? (
            <table className="rd-table rd-answers"><tbody>
              <tr><th scope="row">{t("rdoc.decision")}</th><td><b>{t(`rdoc.state.${r.status}`)}</b></td></tr>
              <tr><th scope="row">{t("rdoc.reviewer")}</th><td>{(view.people[decision.authorId] ?? "").split(" (")[0]}</td></tr>
              <tr><th scope="row">{t("rdoc.when")}</th><td>{fmt.dateTime(decision.at)}</td></tr>
              {decision.text && <tr><th scope="row">{t("rdoc.note")}</th><td>{decision.text}</td></tr>}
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

      {r.status !== "Approved" && <div className="no-print"><ApplicationDecision kind={kind} id={r.id} problems={checks.bad} /></div>}
    </div>
  );
}
