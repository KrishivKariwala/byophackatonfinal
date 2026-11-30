"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/components/I18n";
import { LIVE_SORTS, PAGE_SIZES, liveHref, type LiveQuery } from "@/lib/consumer/live-query";

/** Search, diet, sort and "entries per page" for the live list. Changing any of them reloads the list from page 1; the address always shows the choice. */
export function LiveFilters({ q }: { q: LiveQuery }) {
  const { t } = useT();
  const router = useRouter();
  const [text, setText] = useState(q.q);
  const go = (over: Partial<LiveQuery>) => router.push(liveHref(q, { page: 1, ...over }));
  return (
    <form role="search" aria-label={t("live.filters")} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); go({ q: text.replace(/\s+/g, " ").trim() }); }}>
      <label className="label sm:col-span-2 lg:col-span-1">{t("live.search")}
        <span className="relative block">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" name="q" className="input !pl-9" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} autoComplete="off" />
        </span>
      </label>
      <label className="label">{t("live.diet")}
        <select className="input" value={q.diet} onChange={(e) => go({ diet: e.target.value as LiveQuery["diet"] })}>
          <option value="">{t("live.diet.all")}</option>
          <option value="Vegetarian">{t("diet.Vegetarian")}</option>
          <option value="Non-vegetarian">{t("diet.Non-vegetarian")}</option>
        </select>
      </label>
      <label className="label">{t("live.sort")}
        <select className="input" value={q.sort} onChange={(e) => go({ sort: e.target.value as LiveQuery["sort"] })}>
          {LIVE_SORTS.map((s) => <option key={s} value={s}>{t(`live.sort.${s}`)}</option>)}
        </select>
      </label>
      <label className="label">{t("live.per")}
        <select className="input" value={q.per} onChange={(e) => go({ per: Number(e.target.value) })}>
          {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button className="btn-primary !min-h-[44px] self-end" type="submit">{t("live.searchBtn")}</button>
    </form>
  );
}
