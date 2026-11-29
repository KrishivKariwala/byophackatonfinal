import { CustomerTabs } from "@/components/consumer/CustomerTabs";
import { NavProgress } from "@/components/consumer/NavProgress";
import { kitchenEnabled } from "@/lib/kitchen-themes";

/** Everything under /c is the customer side: the page, and on a phone the bottom bar. Nothing here touches vendor or NGO pages. */
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavProgress />
      <div id="c-page">{children}</div>
      <CustomerTabs street={kitchenEnabled()} />
    </>
  );
}
