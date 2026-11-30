"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Re-reads the page from the database every so often while the tab is on screen. Orders and listings already refresh the page the moment they change (see LiveProvider);
 * this covers what changes only because time passes (an order's pickup window drawing near, a listing's window ending, midnight starting a new day) and is a safety net if the
 * live connection drops. A hidden tab does nothing and refreshes once when it comes back (LiveProvider does that).
 */
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) router.refresh(); }, Math.max(10, seconds) * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
