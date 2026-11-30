import { notFound } from "next/navigation";
import { shownName } from "@/lib/restaurant-name";
import QRCode from "qrcode";
import { Check } from "lucide-react";
import { requirePage } from "@/lib/guard";
import { readDb, now } from "@/lib/store";
import { canNavigate, directionsUrl } from "@/lib/geo";
import { StatusPill } from "@/components/bits";
import { Countdown } from "@/components/client";
import { ReviewForm } from "@/components/p1";
import { OrderMenu } from "@/components/OrderMenu";
import { cancelQuote } from "@/lib/cancel";
import { RULES } from "@/lib/rules";
import { EtaButton } from "@/components/p2-customer";
import { PassTools } from "@/components/consumer/PassTools";
import { Rescued } from "@/components/consumer/Rescued";
import { passportFor } from "@/lib/consumer/passport";
import { kgFor } from "@/lib/impact-config";
import { restaurantOf } from "@/lib/restaurant-name";
import { isFlagOn } from "@/lib/p2/platform";
import { getT } from "@/lib/i18n/server";
import { statusLabel } from "@/components/i18n-helpers";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.pickupPass") };
}

const STEPS = ["Reserved", "Ready", "Picked up"] as const;

/** Reasons the system writes itself are shown in the reader's language; a vendor's own words and demo text stay as written. */
function cancelReasonText(t: (k: string, v?: Record<string, string | number>) => string, reason?: string) {
  if (!reason) return undefined;
  const fixed: Record<string, string> = { "Refunded by an administrator": "cancelr.admin", "Cancelled by customer": "cancelr.customer", "Late cancellation by customer (no refund)": "cancelr.customerLate" };
  if (fixed[reason]) return t(fixed[reason]);
  const m = /^Vendor cancelled listing: ([\s\S]*)$/.exec(reason);
  return m ? t("cancelr.vendor", { reason: m[1] }) : reason;
}

export default async function OrderPass({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePage("customer");
  const { t, fmt } = await getT();
  const { id } = await params;
  const db = await readDb();
  const r = db.reservations.find((x) => x.id === id && x.customerId === me.id); // owner-only
  if (!r) notFound();
  const l = db.listings.find((x) => x.id === r.listingId)!;
  const v = db.vendors.find((x) => x.id === r.vendorId)!;
  const o = db.outlets.find((x) => x.id === r.outletId)!;
  const p = db.payments.find((x) => x.reservationId === r.id);
  const n = now(db);
  const active = r.status === "Reserved" || r.status === "Ready";
  const qr = active ? await QRCode.toDataURL(`sap:${r.qrToken}`, { margin: 1, width: 360, color: { dark: "#2A0A0A", light: "#FFFFFF" } }) : null;
  const stepIdx = STEPS.indexOf(r.status as (typeof STEPS)[number]);
  const started = n >= Date.parse(l.windowStart);
  const quote = cancelQuote(db, r, l);
  const review = db.reviews.find((x) => x.reservationId === r.id);
  const canReview = r.status === "Picked up" && !review && r.pickedUpAt && n <= Date.parse(r.pickedUpAt) + RULES.REVIEW_WINDOW_HOURS * 3600_000;
  const events = db.reservationEvents.filter((e) => e.reservationId === r.id);
  const celebrate = r.status === "Picked up" && !!r.pickedUpAt && n - Date.parse(r.pickedUpAt) <= 7 * 86_400_000;
  const pp = celebrate ? passportFor(db, me, n) : null;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 px-4 py-8">
      <div className="flex flex-col items-center gap-3 rounded-[2rem] bg-burgundy p-6 text-cream">
        <p className="eyebrow text-peach">{t("order.pass", { ref: r.ref })}</p>
        <h1 className="display text-center text-3xl">
          {r.status === "Ready" ? t("order.readyForYou") : r.status === "Reserved" ? t("order.reserved") : statusLabel(t, r.status).toUpperCase()}
        </h1>
        <ol className="flex w-full gap-1.5" aria-label={t("order.progress")}>
          {STEPS.map((s, i) => (
            <li key={s} className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold ${i <= stepIdx ? "bg-peach text-burgundy" : "border border-peach/60 text-peach"}`} aria-current={i === stepIdx ? "step" : undefined}>
              {i < stepIdx && <Check size={12} aria-hidden="true" />}{statusLabel(t, s)}
            </li>
          ))}
        </ol>
        {qr ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={t("order.qrAlt", { ref: r.ref })} width={220} height={220} className="rounded-2xl bg-white p-2" />
            <p className="text-xs text-peach">{t("order.orTell")}</p>
            <p className="display text-5xl tracking-[0.3em]" aria-label={t("order.fallbackAria", { code: r.code.split("").join(" ") })}>{r.code}</p>
            <p className="text-center text-[11px] text-peach">{t("order.once", { vendor: shownName(v, o) })}</p>
          </>
        ) : (
          <p className="rounded-xl bg-cream/10 p-3 text-center text-sm">
            {r.status === "Picked up" ? t("order.collected", { when: fmt.dateTime(r.pickedUpAt!) }) : r.status === "No-show" ? t(l.donateRest ? "cx.noShow.donate" : "cx.noShow.plain") : cancelReasonText(t, r.cancelReason) ?? t("order.isStatus", { status: statusLabel(t, r.status).toLowerCase() })}
          </p>
        )}
      </div>
      {pp && <Rescued id={r.id} qty={r.qty} restaurant={restaurantOf(o, v.businessName).replace(/\s*\(Demo\)\s*$/, "")} kg={kgFor(r.qty)} total={pp.meals} streakWeeks={pp.streakWeeks} />}
      <div className="card flex flex-col gap-1.5 p-4 text-sm">
        <div className="flex items-center justify-between"><b>{shownName(v, o)}</b><StatusPill status={r.status} /></div>
        <p>{r.qty} × {l.title} · ₹{r.amount}{r.creditApplied ? <span className="text-muted"> {t("order.paidWithCredit", { amount: r.creditApplied })}</span> : null}</p>
        <p className="text-muted">{t("order.payment", { status: p ? statusLabel(t, p.status) : "—", method: r.method === "online" ? t("order.methodOnline") : t("order.methodPickup") })}</p>
        <p className="text-muted">{t("order.window", { window: fmt.window(l.windowStart, l.windowEnd) })}</p>
        {active && (
          <p className="font-bold text-tomato">
            {started ? <Countdown to={l.windowEnd} serverNow={n} label={t("order.untilClose")} endedText={t("order.windowClosed")} /> : <Countdown to={l.windowStart} serverNow={n} label={t("order.untilOpen")} endedText={t("order.pickupOpen")} />}
          </p>
        )}
        <p className="text-muted">{o.address}</p>
        {canNavigate(o) ? <>
          <a className="btn-primary mt-2" href={directionsUrl({ ...o, name: shownName(v, o) })} target="_blank" rel="noreferrer">{t("order.directions")}</a>
          <p className="text-[11px] text-muted">{t("order.directionsNote")}</p>
        </> : <p className="text-[11px] text-muted" data-testid="no-directions">{t("loc.demoPlace")}</p>}
      </div>
      {active && qr && <PassTools refNo={r.ref} code={r.code} shop={shownName(v, o)} address={o.address} lat={o.lat} lng={o.lng} startMs={Date.parse(l.windowStart)} endMs={Date.parse(l.windowEnd)} windowText={fmt.window(l.windowStart, l.windowEnd)} qr={qr} open={started && n <= Date.parse(l.windowEnd)} />}
      {r.status === "Picked up" && l.surpriseBag && <p className="rounded-2xl bg-peach p-4 text-sm text-burgundy"><b>{t("order.surprise")}</b> {l.description.startsWith("Surprise Bag") ? t("order.surpriseVaried") : l.description}</p>}
      {active && isFlagOn("liveEta") && <EtaButton reservationId={r.id} outlet={{ lat: o.lat, lng: o.lng }} initialMinutes={r.etaMinutes} canStart={n >= Date.parse(l.windowStart) - 90 * 60_000 && n <= Date.parse(l.windowEnd)} />}
      {canReview && <ReviewForm reservationId={r.id} />}
      {review && <p className="card p-4 text-sm">{t("order.youRated")} {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}{review.text && <span className="text-muted"> — {review.text}</span>}</p>}
      <OrderMenu reservationId={r.id} active={active} free={quote.free} refund={quote.refundAmount} freeUntil={fmt.dateTime(quote.freeUntil)} minutes={RULES.CANCEL_FREE_MINUTES_BEFORE_START}
        history={events.map((e) => `${fmt.dateTime(e.at)} · ${e.from ? `${statusLabel(t, e.from)} → ` : ""}${statusLabel(t, e.to)}${e.note ? ` (${e.note})` : ""}`)} />
    </div>
  );
}
