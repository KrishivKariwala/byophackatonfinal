import { notFound, redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { readDb, now } from "@/lib/store";
import { getT } from "@/lib/i18n/server";
import { walkView } from "@/lib/consumer/walk";
import { reserveFor } from "@/lib/consumer/reserve";
import { restaurantView } from "@/lib/consumer/restaurant";
import { CustomerWalk } from "@/components/consumer/CustomerWalk";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ outletId: string }> }) {
  const v = restaurantView(await readDb(), (await params).outletId);
  return { title: v ? v.plain : "SAVE A PLATE" };
}

/** The walk-in: for a restaurant with its own look. Its whole kitchen is walked whether or not a dish is listed today (a dish that is not listed shows dimmed); any other restaurant gets the ordinary menu page. */
export default async function WalkPage({ params, searchParams }: { params: Promise<{ outletId: string }>; searchParams: Promise<{ from?: string }> }) {
  const me = await requirePage("customer");
  const { outletId } = await params;
  const { from } = await searchParams;
  const db = await readDb();
  const n = now(db);
  if (!restaurantView(db, outletId, n)) notFound();
  const w = walkView(db, outletId, n);
  if (!w) redirect(`/c/restaurant/${outletId}`);
  const { t } = await getT();
  const vendor = db.vendors.find((x) => x.id === w.view.vendorId)!;
  const reserve = reserveFor(db, me, { payAtPickup: w.view.payAtPickup }, vendor.maxUnitsPerOrder, n, t);
  return (
    <CustomerWalk theme={w.theme} dishes={JSON.parse(JSON.stringify(w.dishes))} extras={JSON.parse(JSON.stringify(w.extras))} reserve={reserve}
      restaurant={{ outletId, name: w.view.plain, area: w.view.area }} fromStreet={from === "street"} />
  );
}
