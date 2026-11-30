import Link from "next/link";
import { getT } from "@/lib/i18n/server";

/** A plain-language privacy or terms page: a title, a note that it is the pilot's draft, then short sections (catalog keys `legal.<page>.<n>.h` / `.b`). */
export async function LegalPage({ page, sections }: { page: "privacy" | "terms"; sections: number }) {
  const { t } = await getT();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6">
      <h1 className="page-title">{t(`legal.${page}.title`)}</h1>
      <p className="rounded-xl bg-cream p-3 text-sm font-semibold text-burgundy">{t("legal.draft")}</p>
      {Array.from({ length: sections }, (_, i) => i + 1).map((n) => (
        <section key={n} className="card p-5" aria-labelledby={`lg-${n}`}>
          <h2 id={`lg-${n}`} className="editorial text-2xl">{t(`legal.${page}.${n}.h`)}</h2>
          <p className="mt-2 text-sm leading-relaxed">{t(`legal.${page}.${n}.b`)}</p>
        </section>
      ))}
      <p className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link className="inline-flex min-h-[44px] items-center text-tomato underline" href={page === "privacy" ? "/terms" : "/privacy"}>{t(page === "privacy" ? "legal.terms" : "legal.privacy")}</Link>
        <Link className="inline-flex min-h-[44px] items-center text-tomato underline" href="/account">{t("acct.title")}</Link>
      </p>
    </div>
  );
}
