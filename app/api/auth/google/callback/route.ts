import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GOOGLE_COOKIE, GOOGLE_PENDING_COOKIE, GoogleError, finishFlow, googleConfigured, seal, siteOrigin } from "@/lib/google";
import { findAccount, homeFor, linkGoogle, registerAccount, signInExisting } from "@/lib/auth";
import { setSession } from "@/lib/session";
import { readDb } from "@/lib/store";
import { RuleError } from "@/lib/rules";
import { deviceId } from "@/lib/p2/device";

export const dynamic = "force-dynamic";

/**
 * Google sends the person back here. The rules are the same as for a phone number: one Google account (and one e-mail) = one account PER SIDE.
 *   sign in    : an account that exists signs in (found by its Google identity, or by the e-mail Google verified, which is then linked); none says "no account yet".
 *   create     : a customer is created on the spot; a vendor or NGO must still verify a phone number first (the pending identity waits in a signed cookie);
 *                an account that already exists is told "you already have an account", and is NOT signed in.
 */
export async function GET(req: Request) {
  const u = new URL(req.url), origin = siteOrigin(req), jar = await cookies();
  const flowRaw = jar.get(GOOGLE_COOKIE)?.value;
  const done = (to: string) => { const r = NextResponse.redirect(new URL(to, origin)); r.cookies.set(GOOGLE_COOKIE, "", { path: "/api/auth/google", maxAge: 0 }); return r; };
  let role = "customer", mode: "signin" | "register" = "signin";
  try {
    const peek = JSON.parse(Buffer.from((flowRaw ?? "").split(".")[0] || "e30", "base64url").toString("utf8")); if (peek.role) role = peek.role; if (peek.mode === "register") mode = "register";
  } catch { /* unreadable: the checks below refuse it */ }
  const back = (notice: string, extra = "") => done(`/signin?role=${role}&mode=${mode}&notice=${notice}${extra}`);
  if (!googleConfigured()) return back("google_off");
  if (u.searchParams.get("error")) return back("google_cancelled"); // the person pressed Cancel at Google
  const code = u.searchParams.get("code"), state = u.searchParams.get("state");
  if (!code || !state) return back("google_failed");
  try {
    const { identity, flow } = await finishFlow({ code, state, cookie: flowRaw, origin });
    role = flow.role; mode = flow.mode;
    const found = await findAccount({ role: flow.role, googleSub: identity.sub, email: identity.email });
    const next = flow.next;
    if (mode === "register") {
      if (found) return back("already_registered"); // "You already have an account"
      if (flow.role === "customer") {
        const { profile, home } = await registerAccount({ name: identity.name, email: identity.email, googleSub: identity.sub, role: "customer" });
        await setSession(profile.id, profile); await deviceId();
        return done(next ?? home);
      }
      // a vendor or an NGO is verified by an admin and reachable by phone: the phone number still has to be proved. Keep the Google identity until then.
      const r = done(`/signin?role=${flow.role}&mode=register&google=1`);
      r.cookies.set(GOOGLE_PENDING_COOKIE, seal({ sub: identity.sub, email: identity.email, name: identity.name, role: flow.role }, 900), { httpOnly: true, secure: origin.startsWith("https"), sameSite: "lax", path: "/", maxAge: 900 });
      return r;
    }
    // sign in
    if (!found) return back(flow.role === "customer" ? "no_account_customer" : "no_account");
    const db = await readDb(); const profile = db.profiles.find((p) => p.id === found.id);
    if (profile && !profile.googleSub) await linkGoogle(profile.id, identity.sub, identity.email); // found by the e-mail Google verified
    const { profile: me, home } = await signInExisting({ googleSub: identity.sub, role: flow.role });
    await setSession(me.id, me); await deviceId();
    return done(next ?? home ?? homeFor(db, me));
  } catch (e) {
    if (e instanceof RuleError) return back(e.code === "already_registered" ? "already_registered" : "google_failed");
    if (e instanceof GoogleError) { console.error("google sign-in:", e.code, e.message); return back(e.code === "email_unverified" ? "google_email" : "google_failed"); }
    console.error("google sign-in failed:", e); return back("google_failed");
  }
}
