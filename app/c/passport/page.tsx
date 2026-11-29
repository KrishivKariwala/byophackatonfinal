import Link from "next/link";
import { Flame, MapPin, Stamp as StampIcon } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { readDb, now } from "@/lib/store";
import { HOOD_MIN_OTHERS, passportFor } from "@/lib/consumer/passport";
import { hoodLabel } from "@/components/i18n-helpers";
import { ShareButton } from "@/components/consumer/ShareButton";

export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getT(); return { title: t("cx.pp.title") }; }

/** The rescue passport: a stamp for each restaurant rescued from, a gentle weekly streak, places to stamp next, and what the neighbourhood rescued this month. */
export default async function PassportPage() {
  const me = await requirePage("customer");
  const { t, fmt } = await getT();
  const db = await readDb();
  const p = passportFor(db, me, now(db));
  const hood = hoodLabel(t, p.hood.name);
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[22px] font-extrabold text-ink sm:page-title">{t("cx.pp.title")}</h1>
        <p className="text-sm text-muted">{t("cx.pp.sub")}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm font-bold text-burgundy"><span>{t(p.meals === 1 ? "cx.pp.meals1" : "cx.pp.meals", { n: p.meals })}</span><span>{t(p.stamps.length === 1 ? "cx.pp.places1" : "cx.pp.places", { n: p.stamps.length })}</span></p>
      </div>

      <section aria-labelledby="pp-stamps" className="rounded-3xl border border-line bg-white p-4">
        <h2 id="pp-stamps" className="flex items-center gap-2 text-base font-extrabold text-ink"><StampIcon size={18} aria-hidden="true" />{t("cx.pp.stamps")}</h2>
        {p.stamps.length === 0 ? <p className="mt-2 text-sm text-muted">{t("cx.pp.empty")}</p> : (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {p.stamps.map((s) => (
              <li key={s.name}>
                <Link href={`/c/restaurant/${s.outletId}`} className="flex h-full flex-col items-center gap-1 rounded-2xl border-2 border-dashed p-3 text-center" style={{ borderColor: s.tile }}>
                  <span aria-hidden="true" className="grid h-14 w-14 -rotate-6 place-items-center rounded-full border-4 text-xl font-extrabold" style={{ background: s.tile, color: s.ink, borderColor: `color-mix(in srgb, ${s.tile} 60%, white)` }}>{s.name.charAt(0)}</span>
                  <b className="line-clamp-2 text-sm leading-tight text-ink">{s.name}</b>
                  <span className="text-xs font-semibold text-burgundy">{t(s.orders === 1 ? "cx.pp.rescue1" : "cx.pp.rescues", { n: s.orders })}</span>
                  <span className="text-[11px] text-muted">{t("cx.pp.last", { date: fmt.date(new Date(s.lastMs).toISOString()) })}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {p.meals > 0 && <div className="mt-3"><ShareButton path="/" title={t("cx.pp.title")} text={t(p.meals === 1 ? "cx.pp.shareText1" : p.stamps.length === 1 ? "cx.pp.shareTextPlace" : "cx.pp.shareText", { meals: p.meals, places: p.stamps.length })} /></div>}
      </section>

      {p.next.length > 0 && (
        <section aria-labelledby="pp-next" className="rounded-3xl border border-line bg-white p-4">
          <h2 id="pp-next" className="text-base font-extrabold text-ink">{t("cx.pp.next")}</h2>
          <p className="text-xs text-muted">{t("cx.pp.nextNote")}</p>
          <ul className="mt-2 divide-y divide-line">
            {p.next.map((n) => (
              <li key={n.name}><Link href={`/c/restaurant/${n.outletId}`} className="flex min-h-[56px] items-center gap-3 py-2">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-base font-extrabold" style={{ background: n.tile, color: n.ink }}>{n.name.charAt(0)}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{n.name}</span>
                <span className="shrink-0 text-xs font-bold text-veg">{t(n.live === 1 ? "cx.nDishes1" : "cx.nDishes", { n: n.live })}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="pp-streak" className="flex items-start gap-3 rounded-3xl border border-line bg-white p-4">
        <Flame size={24} aria-hidden="true" className="mt-0.5 shrink-0 text-tomato" />
        <div>
          <h2 id="pp-streak" className="text-base font-extrabold text-ink">{p.streakWeeks > 1 ? t("cx.pp.streakOn", { n: p.streakWeeks }) : p.streakWeeks === 1 ? t("cx.pp.streakOn1") : t("cx.pp.streakNone")}</h2>
          <p className="text-sm text-muted">{p.thisWeek ? t("cx.pp.thisWeekDone") : t("cx.pp.thisWeekOpen")}{p.bestStreakWeeks > 0 && <> {t(p.bestStreakWeeks === 1 ? "cx.pp.streakGentle1" : "cx.pp.streakGentle", { n: p.bestStreakWeeks })}</>}</p>
        </div>
      </section>

      <section aria-labelledby="pp-hood" className="flex items-start gap-3 rounded-3xl border border-line bg-white p-4">
        <MapPin size={24} aria-hidden="true" className="mt-0.5 shrink-0 text-tomato" />
        <div>
          <h2 id="pp-hood" className="text-base font-extrabold text-ink">{t("cx.pp.hood", { hood })}</h2>
          <p className="text-sm text-muted">{p.hood.others < HOOD_MIN_OTHERS ? t("cx.pp.hoodFew", { hood }) : p.hood.mine30 > 0 ? t("cx.pp.hoodLine", { hood, n: p.hood.meals30, mine: p.hood.mine30 }) : t("cx.pp.hoodLine0", { hood, n: p.hood.meals30 })}{p.hood.others >= HOOD_MIN_OTHERS ? ` ${t("cx.pp.people", { n: p.hood.others })}` : ""}</p>
        </div>
      </section>
      <Link href="/c/impact" className="inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.pp.impact")}</Link>
    </div>
  );
}
