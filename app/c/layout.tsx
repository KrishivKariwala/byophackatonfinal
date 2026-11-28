import { CustomerTabs } from "@/components/consumer/CustomerTabs";

/** Everything under /c is the customer side: the page, and on a phone the bottom bar. Nothing here touches vendor or NGO pages. */
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div id="c-page">{children}</div>
      <CustomerTabs />
    </>
  );
}
