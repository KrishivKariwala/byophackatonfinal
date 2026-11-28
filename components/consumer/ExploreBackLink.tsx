"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";

export const LAST_EXPLORE = "sap-last-explore";
/** Where a customer left Explore (its address, with every search and filter), kept for this tab only. */
export const rememberExplore = (search: string) => { try { sessionStorage.setItem(LAST_EXPLORE, search); } catch { /* private mode: Back just goes to a fresh Explore */ } };

/** "Back to explore" that returns to the same search and filters the customer left, not to a fresh page. */
export function ExploreBackLink({ label, className }: { label: string; className?: string }) {
  const [href, setHref] = useState("/c");
  useEffect(() => { try { const s = sessionStorage.getItem(LAST_EXPLORE); if (s && /^\?[\w=&%.,+\-]*$/.test(s)) setHref(`/c${s}`); } catch { /* keep /c */ } }, []);
  return <Link href={href} className={className ?? "mb-3 inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-tomato"}><ChevronLeft size={16} aria-hidden="true" />{label}</Link>;
}
