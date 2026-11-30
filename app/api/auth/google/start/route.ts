import { NextResponse } from "next/server";
import { GOOGLE_COOKIE, googleConfigured, siteOrigin, startFlow } from "@/lib/google";
import { SELF_ROLES } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { clientKey } from "@/lib/otp";

export const dynamic = "force-dynamic";

/** GET /api/auth/google/start?role=customer|vendor|ngo&mode=signin|register[&next=/join/...]: sends the browser to Google (the callback does the rest). */
export async function GET(req: Request) {
  const u = new URL(req.url), origin = siteOrigin(req);
  const role = SELF_ROLES.includes(u.searchParams.get("role") as never) ? u.searchParams.get("role")! : "customer";
  const mode = u.searchParams.get("mode") === "register" ? "register" : "signin";
  const back = (notice: string) => NextResponse.redirect(new URL(`/signin?role=${role}&mode=${mode}&notice=${notice}`, origin));
  if (!googleConfigured()) return back("google_off");
  try { rateLimit(`google:${clientKey(req.headers)}`, 20, 10 * 60_000); } catch { return back("rate_limited"); }
  const next = /^\/join\/[\w-]{10,}$/.test(u.searchParams.get("next") ?? "") ? u.searchParams.get("next")! : undefined;
  const { url, cookie } = startFlow({ role, mode, next, origin });
  const res = NextResponse.redirect(url);
  res.cookies.set(GOOGLE_COOKIE, cookie, { httpOnly: true, secure: origin.startsWith("https"), sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
  return res;
}
