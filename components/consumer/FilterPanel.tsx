"use client";
import { useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import { NEIGHBOURHOODS, type Neighbourhood } from "@/lib/geo";
import { ALLERGENS, type Cuisine } from "@/lib/consumer/taxonomy";
import { CATEGORY_IDS, DIETS, SORT_IDS, type FilterState } from "@/lib/consumer/filters";

export interface SavedFilter { name: string; qs: string }

const Chip = ({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: React.ReactNode; label?: string }) => (
  <button type="button" aria-pressed={on} aria-label={label} onClick={onClick}
    className={`inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${on ? "border-tomato bg-tomato text-white" : "border-line bg-white text-ink hover:border-tomato"}`}>{children}</button>
);
const Group = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <fieldset className="border-b border-line pb-5 pt-4 first:pt-0 last:border-0">
    <legend className="text-sm font-extrabold text-ink">{title}</legend>
    {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    <div className="mt-2.5">{children}</div>
  </fieldset>
);
const toggle = <T,>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** Every filter in one place. Choices apply straight away (the list behind updates), so there is no separate "apply" step to forget. */
export function FilterPanel({ f, set, cuisines, maxPrice, saved, onSave, onApplySaved, onDeleteSaved }: {
  f: FilterState; set: (patch: Partial<FilterState>) => void; cuisines: { id: Cuisine; count: number }[]; maxPrice: number;
  saved: SavedFilter[]; onSave: (name: string) => void; onApplySaved: (s: SavedFilter) => void; onDeleteSaved: (name: string) => void;
}) {
  const { t, fmt } = useT();
  const [name, setName] = useState("");
  const ratings = [{ v: null, k: "cx.any" }, { v: 3, k: "cx.rate3" }, { v: 4, k: "cx.rate4" }, { v: 4.5, k: "cx.rate45" }] as const;
  const offs = [{ v: null, k: "cx.any" }, { v: 30, k: "cx.off30" }, { v: 50, k: "cx.off50" }, { v: 60, k: "cx.off60" }] as const;
  const numField = (id: string, v: number | null, on: (n: number | null) => void, label: string) => (
    <label className="flex-1 text-xs font-semibold text-muted" htmlFor={id}>{label}
      <input id={id} inputMode="numeric" pattern="[0-9]*" value={v ?? ""} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); on(d === "" ? null : Number(d)); }}
        className="input mt-1 !min-h-[48px] w-full text-base text-ink" placeholder="—" />
    </label>
  );
  return (
    <div>
      <Group title={t("cx.f.sort")}>
        <div className="flex flex-wrap gap-2">{SORT_IDS.map((x) => <Chip key={x} on={f.sort === x} onClick={() => set({ sort: x })}>{t(`cx.sort.${x}`)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.diet")} hint={t("cx.f.dietHint")}>
        <div className="flex flex-wrap gap-2">{DIETS.map((d) => <Chip key={d} on={f.diets.includes(d)} onClick={() => set({ diets: toggle(f.diets, d) })}>{t(`cx.diet.${d}`)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.avoid")} hint={t("cx.f.avoidHint")}>
        <div className="flex flex-wrap gap-2">{ALLERGENS.map((a) => <Chip key={a} on={f.avoid.includes(a)} onClick={() => set({ avoid: toggle(f.avoid, a) })}>{t(`cx.allergen.${a}`)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.price")} hint={maxPrice > 0 ? t("cx.f.priceHint", { max: fmt.inr(maxPrice) }) : undefined}>
        <div className="flex items-end gap-3">
          {numField("cx-min", f.minPrice, (n) => set({ minPrice: n }), t("cx.f.from"))}
          <span aria-hidden="true" className="pb-4 text-muted">–</span>
          {numField("cx-max", f.maxPrice, (n) => set({ maxPrice: n }), t("cx.f.to"))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">{[100, 150, 200].map((n) => <Chip key={n} on={f.maxPrice === n && f.minPrice === null} onClick={() => set({ minPrice: null, maxPrice: f.maxPrice === n ? null : n })}>{t("cx.underN", { n: fmt.inr(n) })}</Chip>)}</div>
      </Group>
      {cuisines.length > 0 && (
        <Group title={t("cx.f.cuisine")}>
          <div className="flex flex-wrap gap-2">{cuisines.map((c) => <Chip key={c.id} on={f.cuisines.includes(c.id)} onClick={() => set({ cuisines: toggle(f.cuisines, c.id) })}>{t(`cx.cuisine.${c.id}`)} <span className="ml-1.5 text-xs font-semibold opacity-70">{fmt.number(c.count)}</span></Chip>)}</div>
        </Group>
      )}
      <Group title={t("cx.f.category")}>
        <div className="flex flex-wrap gap-2">{CATEGORY_IDS.map((c) => <Chip key={c} on={f.category === c} onClick={() => set({ category: f.category === c ? "" : c })}>{t(`category.${c}`)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.distance")}>
        <label className="block text-xs font-semibold text-muted" htmlFor="cx-km">{t("cx.f.within", { n: f.radius })}
          <input id="cx-km" type="range" min={0.5} max={10} step={0.5} value={Math.min(10, f.radius)} onChange={(e) => set({ radius: Number(e.target.value) })} className="mt-2 h-11 w-full accent-tomato" />
        </label>
        <label className="mt-2 block text-xs font-semibold text-muted" htmlFor="cx-hood">{t("cx.f.area")}
          <select id="cx-hood" className="input mt-1 !min-h-[48px] w-full text-base text-ink" value={f.hood === "gps" ? "gps" : f.hood} onChange={(e) => e.target.value !== "gps" && set({ hood: e.target.value as Neighbourhood, gps: null })}>
            {f.hood === "gps" && <option value="gps">{t("cx.myLocation")}</option>}
            {Object.keys(NEIGHBOURHOODS).map((h) => <option key={h} value={h}>{hoodLabel(t, h)}</option>)}
          </select>
        </label>
      </Group>
      <Group title={t("cx.f.rating")}>
        <div className="flex flex-wrap gap-2">{ratings.map((r) => <Chip key={r.k} on={f.minRating === r.v} onClick={() => set({ minRating: r.v })}>{t(r.k)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.discount")}>
        <div className="flex flex-wrap gap-2">{offs.map((r) => <Chip key={r.k} on={f.minDiscount === r.v} onClick={() => set({ minDiscount: r.v })}>{t(r.k)}</Chip>)}</div>
      </Group>
      <Group title={t("cx.f.pickup")} hint={t("cx.f.pickupHint")}>
        <div className="flex flex-wrap gap-2">
          <Chip on={f.openNow} onClick={() => set({ openNow: !f.openNow, closingSoon: false })}>{t("cx.openNow")}</Chip>
          <Chip on={f.closingSoon} onClick={() => set({ closingSoon: !f.closingSoon, openNow: false })}>{t("cx.closingSoon")}</Chip>
        </div>
        <div className="mt-3 flex items-end gap-3">
          <label className="flex-1 text-xs font-semibold text-muted" htmlFor="cx-after">{t("cx.f.after")}<input id="cx-after" type="time" value={f.after} onChange={(e) => set({ after: e.target.value })} className="input mt-1 !min-h-[48px] w-full text-base text-ink" /></label>
          <label className="flex-1 text-xs font-semibold text-muted" htmlFor="cx-by">{t("cx.f.by")}<input id="cx-by" type="time" value={f.by} onChange={(e) => set({ by: e.target.value })} className="input mt-1 !min-h-[48px] w-full text-base text-ink" /></label>
        </div>
      </Group>
      <Group title={t("cx.f.bags")}>
        <Chip on={f.surpriseOnly} onClick={() => set({ surpriseOnly: !f.surpriseOnly })}>{t("cx.surpriseOnly")}</Chip>
      </Group>
      <Group title={t("cx.saved.title")} hint={t("cx.saved.hint")}>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onSave(name.trim()); setName(""); } }}>
          <label className="sr-only" htmlFor="cx-save-name">{t("cx.saved.name")}</label>
          <input id="cx-save-name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={t("cx.saved.name")} className="input !min-h-[48px] flex-1 text-base text-ink" />
          <button className="btn-outline !min-h-[48px] shrink-0 !px-4" disabled={!name.trim()}><Bookmark size={16} aria-hidden="true" />{t("cx.saved.save")}</button>
        </form>
        {saved.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2">{saved.map((s) => (
            <li key={s.name} className="flex items-center gap-2 rounded-xl border border-line px-3">
              <button type="button" onClick={() => onApplySaved(s)} className="min-h-[44px] flex-1 truncate text-left text-sm font-bold text-ink">{s.name}</button>
              <button type="button" onClick={() => onDeleteSaved(s.name)} aria-label={t("cx.saved.delete", { name: s.name })} className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand"><Trash2 size={16} aria-hidden="true" /></button>
            </li>
          ))}</ul>
        )}
      </Group>
    </div>
  );
}
