import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { ApplicationChecks as Result, CheckLevel } from "@/lib/application-checks";
import { hoodLabel } from "@/components/i18n-helpers";

type T = (key: string, vars?: Record<string, string | number>) => string;
const ICON = { ok: CheckCircle2, warn: AlertTriangle, bad: XCircle } as const;
const TONE: Record<CheckLevel, string> = { ok: "text-ink", warn: "text-burgundy", bad: "text-tomato" };
const ICON_TONE: Record<CheckLevel, string> = { ok: "text-veg", warn: "text-burgundy", bad: "text-tomato" };

/** The verdict as a small label (used in the approvals list too). */
export function VerdictChip({ result, t }: { result: Result; t: T }) {
  const cls = result.verdict === "problems" ? "bg-tomato text-white" : result.verdict === "check" ? "bg-peach text-burgundy" : "bg-veg text-white";
  const label = result.verdict === "problems" ? t("chk.verdict.problems", { bad: result.bad, warn: result.warn }) : result.verdict === "check" ? t("chk.verdict.check", { warn: result.warn }) : t("chk.verdict.ready");
  return <span className={`chip ${cls}`}>{label}</span>;
}

/** The admin's checklist for one registration (see lib/application-checks.ts): problems first, each with an icon AND a word, so colour is never the only signal. */
export function ApplicationChecks({ result, t }: { result: Result; t: T }) {
  return (
    <section className="card p-5" aria-labelledby="chk-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="chk-h" className="editorial text-2xl">{t("chk.title")}</h2>
        <VerdictChip result={result} t={t} />
      </div>
      <p className="mt-1 text-sm text-muted">{t("chk.help")}</p>
      <ul className="mt-3 flex flex-col gap-2" data-testid="app-checks">
        {result.checks.map((c, i) => {
          const Icon = ICON[c.level];
          const vars = { ...(c.vars ?? {}) } as Record<string, string | number>;
          if (c.id === "dup" && vars.what) vars.what = t(`chk.what.${vars.what}`);
          if (c.id === "place" && vars.how) vars.how = t(`chk.how.${vars.how}`);
          if (vars.area) vars.area = hoodLabel(t, String(vars.area));
          if (vars.named) vars.named = String(vars.named).split(", ").map((h) => hoodLabel(t, h)).join(", ");
          return (
            <li key={`${c.id}-${i}`} className={`flex items-start gap-2 text-sm ${TONE[c.level]}`} data-check={c.id} data-level={c.level}>
              <Icon size={18} className={`mt-0.5 shrink-0 ${ICON_TONE[c.level]}`} aria-hidden="true" />
              <span><b className="mr-1 text-xs uppercase">{t(`chk.level.${c.level}`)}</b>{t(`chk.${c.id}.${c.level}`, vars)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
