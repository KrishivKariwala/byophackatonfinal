import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { checkAccountRules, loginOrSignup, registerAccount, signInExisting } from "@/lib/auth";
import { verifyOtp } from "@/lib/otp";
import { setSession } from "@/lib/session";
import { redeemReferralCode } from "@/lib/p2/credits";
import { deviceId } from "@/lib/p2/device";

/**
 * Step two of phone sign-in / sign-up: the code. `mode` says what the person asked for:
 *   "signin"   an account that exists (a number with no account is told so, and offered to create one)
 *   "register" create an account (a number that already has one is told "you already have an account")
 * The code is checked for real (lib/otp.ts): wrong, expired and too-many-tries each say so. Nothing is created unless the code is right.
 * (Without `mode` the old find-or-create behaviour is kept for scripts that call this directly.)
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ name?: string; phone: string; otp: string; role: string; mode?: "signin" | "register"; referralCode?: string }>(req);
    const phone = String(b.phone ?? "");
    if (!/^\+?\d[\d\s]{9,14}$/.test(phone)) throw new RuleError("phone_invalid", "Enter a valid phone number.");
    if (b.mode) await checkAccountRules({ phone, role: String(b.role ?? ""), mode: b.mode });
    await verifyOtp(phone, String(b.otp ?? ""));
    let profile, home, existing = true;
    if (b.mode === "signin") ({ profile, home } = await signInExisting({ phone, role: b.role }));
    else if (b.mode === "register") { ({ profile, home } = await registerAccount({ name: b.name, phone, role: b.role })); existing = false; }
    else ({ profile, existing, home } = await loginOrSignup({ name: b.name, phone, role: b.role }));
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
