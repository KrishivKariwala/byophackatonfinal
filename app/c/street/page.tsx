import { redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { getT } from "@/lib/i18n/server";
import { readDb, now } from "@/lib/store";
import { sweep } from "@/lib/services";
import { kitchenEnabled } from "@/lib/kitchen-themes";
import { streetView } from "@/lib/consumer/street";
import { currentWeather } from "@/lib/consumer/weather";
import { StreetView } from "@/components/consumer/street/StreetView";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("cx.st.title") };
}

const DEMO_MOODS = new Set(["rain", "storm", "clear", "dusk", "dawn", "night"]);

/**
 * The Walking Street: the restaurants with their own look as shopfronts on one street, under Bangalore's real sky. A search builds a street of the shops with a
 * matching dish today. On test deployments `?weather=rain|storm|clear|dusk|dawn|night` shows any mood. The street is a test-deployment feature (like the 3D kitchens): elsewhere it
 * lists the restaurants that are open with matching dishes, without shopfronts.
 */
export default async function StreetPage({ searchParams }: { searchParams: Promise<{ q?: string; weather?: string }> }) {
  await requirePage("customer");
  if (!kitchenEnabled()) redirect("/c");
  await sweep();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const db = await readDb();
  const n = now(db);
  const demo = true; // (the street exists on test deployments only, so the demo switch does too)
  const demoSel = demo && typeof sp.weather === "string" && DEMO_MOODS.has(sp.weather) ? sp.weather : "";
  const [view, weather] = await Promise.all([streetView(db, q, n), currentWeather(n, demoSel || undefined)]);
  return <StreetView view={JSON.parse(JSON.stringify(view))} weather={weather} demo={demo} demoSel={demoSel} />;
}
