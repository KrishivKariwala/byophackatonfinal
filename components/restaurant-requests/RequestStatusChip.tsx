"use client";
import { useT } from "@/components/I18n";
import type { RestaurantRequestStatus } from "@/lib/types";

const TONE: Record<RestaurantRequestStatus, string> = {
  Submitted: "bg-cream text-burgundy",
  "Needs info": "bg-peach text-burgundy",
  Approved: "bg-[#E6F2E9] text-veg",
  Rejected: "bg-sand text-tomato",
  Withdrawn: "bg-sand text-muted",
};
/** The status of a restaurant request, in words the reader's language has ("Waiting for the admin", "The admin asked for more details", ...). */
export function RequestStatusChip({ status }: { status: RestaurantRequestStatus }) {
  const { t } = useT();
  return <span className={`chip ${TONE[status]}`}>{t(`rr.status.${status}`)}</span>;
}
