"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Footprints } from "lucide-react";
import { useT } from "@/components/I18n";
import { WALK_PREF } from "./CustomerWalk";

/**
 * "Walk in": the way into a restaurant's 3D kitchen from its menu page. A customer who walked in before is taken in by themselves the first time they open the
 * restaurant in a visit (once, so Back always works), but only on a device that is happy to draw 3D: not with reduced motion, not on a very weak phone.
 */
export function WalkInButton({ outletId, brand, ink }: { outletId: string; brand?: string; ink?: string }) {
  const { t } = useT();
  const router = useRouter();
  useEffect(() => {
    let pref: string | null = null; let did = false;
    try { pref = localStorage.getItem(WALK_PREF); did = sessionStorage.getItem(`sap-walk-auto-${outletId}`) === "1"; } catch { return; }
    if (pref !== "on" || did) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 2 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 1;
    const saver = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (reduce || lowEnd || saver) return;
    try { sessionStorage.setItem(`sap-walk-auto-${outletId}`, "1"); } catch { /* ignore */ }
    router.push(`/c/restaurant/${outletId}/walk?door=1`);
  }, [outletId, router]);
  return (
    <Link href={`/c/restaurant/${outletId}/walk?door=1`} className="mt-3 flex min-h-[56px] items-center justify-between gap-3 rounded-2xl px-5 text-left shadow-md transition hover:-translate-y-0.5"
      style={{ background: brand ?? "#790000", color: ink ?? "#fff" }}>
      <span className="flex items-center gap-3"><Footprints size={22} aria-hidden="true" /><span><b className="block text-base">{t("cx.w.walkIn")}</b><span className="block text-xs opacity-90">{t("cx.w.walkInHint")}</span></span></span>
      <span aria-hidden="true" className="text-xl">→</span>
    </Link>
  );
}
