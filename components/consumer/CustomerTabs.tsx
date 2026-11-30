"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Compass, Footprints, ListChecks, ShoppingBag, UserRound } from "lucide-react";
import { useT } from "@/components/I18n";

/** The customer's bottom bar on a phone: the top-level places only, labelled, with the current one marked. */
export function CustomerTabs({ street }: { street: boolean }) {
  const { t } = useT();
  const path = usePathname() ?? "";
  // tells the rest of the page (the test ribbon) that a bottom bar is showing on a phone
  useEffect(() => { document.documentElement.setAttribute("data-tabbar", ""); return () => document.documentElement.removeAttribute("data-tabbar"); }, []);
  const all = [
    { href: "/c", key: "cx.tab.explore", Icon: Compass, on: path === "/c" || path.startsWith("/c/listing") || path.startsWith("/c/checkout") },
    { href: "/c/live", key: "cx.tab.live", Icon: ListChecks, on: path.startsWith("/c/live") },
    { href: "/c/street", key: "cx.tab.street", Icon: Footprints, on: path.startsWith("/c/street") },
    { href: "/c/orders", key: "cx.tab.orders", Icon: ShoppingBag, on: path.startsWith("/c/orders") },
    { href: "/c/you", key: "cx.tab.you", Icon: UserRound, on: ["/c/you", "/c/impact", "/c/referrals", "/c/following"].some((p) => path.startsWith(p)) },
  ];
  const tabs = street ? all : all.filter((x) => x.href !== "/c/street");
  return (
    <nav aria-label={t("cx.tab.label")} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className={`mx-auto grid max-w-md ${street ? "grid-cols-5" : "grid-cols-4"}`}>
        {tabs.map(({ href, key, Icon, on }) => (
          <li key={href}>
            <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${on ? "text-tomato" : "text-muted"}`}>
              <span className={`grid h-7 w-14 place-items-center rounded-full transition-colors ${on ? "bg-cream" : ""}`}><Icon size={20} aria-hidden="true" strokeWidth={on ? 2.4 : 1.8} /></span>
              {t(key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
