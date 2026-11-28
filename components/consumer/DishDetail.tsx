"use client";
import Link from "next/link";
import { useT } from "@/components/I18n";
import { tOr } from "@/components/i18n-helpers";
import type { ExploreItem } from "@/lib/consumer/explore";
import { ReserveBox } from "@/app/c/listing/[id]/ReserveBox";
import { DietMark, DishPicture, TilePhoto } from "./bits";
import { ShareButton } from "./ShareButton";
import { PriceAlert } from "./PriceAlert";

/** what every reserve box for one outlet shares (the customer's limits and the outlet's payment options); the dish gives its own price and stock */
export interface ReserveCommon {
  payAtPickup: boolean; payAtPickupNote: string; activeCount: number; policy: string; creditBalance: number; creditMaxPct: number; maxActive: number; holdMinutes: number;
  unitCap: number; suspended: string | null; limits: string;
  /** the customer's account id: alerts are kept on their phone under it */ uid?: string;
}

/** Everything about one dish plus the real reserve box (quantity, pay now or at pickup, credit): the body of the sheet on the restaurant page and in the walk-in. */
export function DishDetail({ item, reserve, photo }: { item: ExploreItem; reserve: ReserveCommon; /** a picture to show when the restaurant has not uploaded one (a demo photo) */ photo?: string }) {
  const { t, fmt } = useT();
  return (
    <div className="flex flex-col gap-4">
      {photo && !item.imageUrl
        ? <TilePhoto title={item.title} restaurant={item.x.restaurantName} tile={item.x.tile} ink={item.x.tileInk} src={photo} className="aspect-[3/2] w-full rounded-2xl" />
        : <DishPicture item={item} className={`${item.imageUrl ? "aspect-[3/2]" : "aspect-[5/2]"} w-full rounded-2xl`} />}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <DietMark diet={item.diet} /><span className="chip bg-cream text-burgundy">{t(`category.${item.category}`)}</span>
        {item.surpriseBag && <span className="chip bg-peach text-burgundy">{t("cx.surpriseWorth", { worth: fmt.inr(item.surpriseWorth ?? item.originalPrice) })}</span>}
      </div>
      <p className="text-sm text-muted">{item.description}</p>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.pickupWindow")}</dt><dd className="font-bold">{fmt.window(item.windowStart, item.windowEnd)}</dd></div>
        <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.available")}</dt><dd className="font-bold">{item.qtyAvailable}</dd></div>
        <div className="col-span-2 rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.allergens")}</dt><dd className="font-bold">{item.allergens.length ? item.allergens.map((a) => tOr(t, `allergen.${a}`, a)).join(", ") : t("listing.noneDeclared")}</dd></div>
        {item.safeUntil && <div className="col-span-2 rounded-xl border border-line p-3"><dt className="text-xs text-muted">{t("listing.eatBy")}</dt><dd className="font-bold">{fmt.dateTime(item.safeUntil)}</dd></div>}
      </dl>
      {reserve.suspended ? <p role="alert" className="rounded-xl bg-sand p-3 text-sm font-semibold text-tomato">{t("listing.suspended", { date: reserve.suspended })}</p> : (
        <ReserveBox listingId={item.id} unitPrice={item.rescuePrice} maxQty={Math.min(reserve.unitCap, item.qtyAvailable)} payAtPickup={reserve.payAtPickup} payAtPickupNote={reserve.payAtPickupNote}
          activeCount={reserve.activeCount} policy={reserve.policy} creditBalance={reserve.creditBalance} creditMaxPct={reserve.creditMaxPct} maxActive={reserve.maxActive} holdMinutes={reserve.holdMinutes} />
      )}
      <p className="text-[11px] text-muted">{reserve.limits}</p>
      <PriceAlert uid={reserve.uid} listingId={item.id} title={item.title} price={item.rescuePrice} nextDrop={item.x.nextDrop?.price} />
      <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
        <ShareButton path={`/c/listing/${item.id}`} title={item.title} text={t("cx.share.text", { title: item.title, restaurant: item.x.restaurantName.replace(/\s*\(Demo\)\s*$/, ""), price: fmt.inr(item.rescuePrice) })} />
        <Link href={`/c/listing/${item.id}`} className="inline-flex min-h-[44px] items-center text-sm font-bold text-tomato underline">{t("cx.r.details")}</Link>
      </div>
    </div>
  );
}
