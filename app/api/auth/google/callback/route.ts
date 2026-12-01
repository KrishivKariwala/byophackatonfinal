import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GOOGLE_COOKIE, GoogleError, finishFlow, siteOrigin } from "@/lib/google";
import { DEMO_COOKIE, DEMO_HOURS, demoByGoogle, demoGooglePass, demoModeOn } from "@/lib/demo-gate";
import { transaction } from "@/lib/store";
import { audit } from "@/lib/core";

export const dynamic = "force-dynamic";

/** Google sends the person back here. An approved, Google-verified address opens the demo account in this browser; anyone else is told it is not approved. */
export async function GET(req: Request) {
  const u = new URL(req.url), origin = siteOrigin(req), flow = (await cookies()).get(GOOGLE_COOKIE)?.value;
  const done = (why?: string) => {
    const r = NextResponse.redirect(new URL(`/signin?all=1${why ? `&demo=${why}` : ""}`, origin));
    r.cookies.set(GOOGLE_COOKIE, "", { path: "/api/auth/google", maxAge: 0 });
    return r;
  };
  if (!demoModeOn() || !demoByGoogle()) return done("failed");
  if (u.searchParams.get("error")) return done("cancelled"); // the person pressed Cancel at Google
  const code = u.searchParams.get("code"), state = u.searchParams.get("state");
  if (!code || !state) return done("failed");
  try {
    const { identity } = await finishFlow({ code, state, cookie: flow, origin });
    const pass = demoGooglePass(identity.email);
    await transaction((tx) => { audit(tx, "system", pass ? "demo_opened_google" : "demo_refused_google", "demo", "demo", identity.email); }).catch((e) => console.error("demo audit:", e));
    if (!pass) return done("denied");
    const r = done();
    r.cookies.set(DEMO_COOKIE, pass, { httpOnly: true, secure: origin.startsWith("https"), sameSite: "lax", path: "/", maxAge: DEMO_HOURS * 3600 });
    return r;
  } catch (e) {
    console.error("google sign-in:", e instanceof GoogleError ? `${e.code} ${e.message}` : e);
    return done("failed");
  }
}
