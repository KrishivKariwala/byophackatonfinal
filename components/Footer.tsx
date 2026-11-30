"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { useT } from "./I18n";

export function Footer() {
  const { t } = useT();
  // The landing page is kept clean: the demo notice stays in the header bar there.
  const path = usePathname();
  if (path === "/") return null;
  // on the customer side a phone has a bottom tab bar over the page end: leave room under the footer so nothing is hidden behind it
  const customer = path === "/c" || path?.startsWith("/c/");
  return (
    <footer className={`mt-16 bg-logobg ${customer ? "pb-[4.5rem] md:pb-0" : ""}`}>
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <Logo width={96} />
        <div className="flex-1 text-xs text-burgundy">
          <p className="font-semibold tracking-wide">{t("footer.tagline")}</p>
          <p className="mt-1 text-muted">{t("footer.demoNote")}</p>
          <p className="mt-1 flex gap-4 font-semibold">
            <Link className="inline-flex min-h-[44px] items-center underline" href="/privacy">{t("legal.privacy")}</Link>
            <Link className="inline-flex min-h-[44px] items-center underline" href="/terms">{t("legal.terms")}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
