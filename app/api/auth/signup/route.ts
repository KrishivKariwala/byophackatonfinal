import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { clientKey, registerWithPassword, signInWithPassword } from "@/lib/signin";
import { setSession } from "@/lib/session";
import { redeemReferralCode } from "@/lib/p2/credits";
import { deviceId } from "@/lib/p2/device";

/**
 * Sign in ("signin") or create an account ("register") with a mobile number and a password, on one side. Passwords are checked and stored as scrypt hashes
 * (lib/passwords.ts); wrong attempts are limited (lib/signin.ts). The session is an HttpOnly cookie.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ name?: string; phone: string; password: string; role: string; mode: "signin" | "register"; referralCode?: string }>(req);
    if (b.mode !== "signin" && b.mode !== "register") throw new RuleError("action_invalid", "Unknown action.");
    const who = clientKey(req.headers), existing = b.mode === "signin";
    const { profile, home } = existing
      ? await signInWithPassword({ phone: b.phone, password: b.password, role: b.role, who })
      : await registerWithPassword({ name: b.name, phone: b.phone, password: b.password, role: b.role, who });
    await setSession(profile.id, profile);
    // A referral code typed at sign-up applies to a brand-new customer. A bad code never blocks the sign-up: the reason is returned instead.
    let referral: { ok: boolean; error?: string } | undefined;
    if (!existing && profile.role === "customer" && b.referralCode?.trim()) {
      try { await redeemReferralCode(profile, { code: b.referralCode, deviceId: await deviceId() }); referral = { ok: true }; }
      catch (e) { referral = { ok: false, error: (e as Error).message }; }
    } else await deviceId(); // remember this browser (anonymous id) so a later redeem can detect a reused device
    return { id: profile.id, role: profile.role, existing, home, referral };
  });
}
