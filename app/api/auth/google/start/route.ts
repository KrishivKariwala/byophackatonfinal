import { NextResponse } from "next/server";
import { GOOGLE_COOKIE, siteOrigin, startFlow } from "@/lib/google";
import { demoByGoogle, demoModeOn } from "@/lib/demo-gate";
import { rateLimit } from "@/lib/ratelimit";
import { clientKey } from "@/lib/signin";

export const dynamic = "force-dynamic";

/** GET: sends the browser to Google to prove who is opening the demo account (the callback does the rest). */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const back = (why: string) => NextResponse.redirect(new URL(`/signin?all=1&demo=${why}`, origin));
  if (!demoModeOn() || !demoByGoogle()) return back("failed");
  try { rateLimit(`google:${clientKey(req.headers)}`, 20, 10 * 60_000); } catch { return back("failed"); }
  const { url, cookie } = startFlow({ origin });
  const res = NextResponse.redirect(url);
  res.cookies.set(GOOGLE_COOKIE, cookie, { httpOnly: true, secure: origin.startsWith("https"), sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
  return res;
}
