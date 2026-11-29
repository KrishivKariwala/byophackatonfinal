"use client";
import { useT } from "@/components/I18n";
import type { KitchenDish } from "@/lib/kitchen-themes";

/**
 * The signature dishes a restaurant has not listed today, shown in grey with their menu price ("Nothing listed right now"), so its menu page is never empty and every dish can
 * still be looked at in its kitchen (the "Walk in" button above the page). They cannot be reserved: there is nothing to reserve until the restaurant lists them.
 */
export function UnlistedMenu({ dishes, restaurant, none }: { dishes: KitchenDish[]; restaurant: string; /** nothing at all is listed today */ none: boolean }) {
  const { t } = useT();
  if (dishes.length === 0) return null;
  return (
    <section aria-labelledby="h-unlisted" data-testid="unlisted-menu">
      <h2 id="h-unlisted" className="mb-1 text-lg font-extrabold">{none ? t("cx.w.nothing") : t("cx.w.unlistedTitle")}</h2>
      <p className="mb-2 text-sm text-muted">{t("cx.w.unlistedNote", { name: restaurant })}</p>
      <ul className="grid gap-2 md:grid-cols-2">
        {dishes.map((d) => (
          <li key={d.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-sand/60 p-2.5" style={{ filter: "grayscale(1)", opacity: 0.88 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.plate} alt="" loading="lazy" decoding="async" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
            <span className="min-w-0 flex-1">
              <b className="block truncate text-sm text-ink">{t(d.nameKey)}</b>
              <span className="block text-xs text-muted">{t("cx.w.menuPrice", { price: d.full })}</span>
            </span>
            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-muted">{t("cx.w.unavail")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
