"use client";
import { useT } from "@/components/I18n";

/** If a customer page cannot load (a dropped connection, a server hiccup) the customer gets a plain message and a way to retry, never a blank screen. */
export default function CustomerError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useT();
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="page-title">{t("cx.err.title")}</h1>
      <p className="mt-2 text-sm text-muted">{t("cx.err.body")}</p>
      <button type="button" className="btn-primary mt-6 !min-h-[48px] !px-8" onClick={reset}>{t("cx.retry")}</button>
    </div>
  );
}
