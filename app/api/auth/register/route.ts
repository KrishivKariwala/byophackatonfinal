import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { checkAccountRules, registerAccount } from "@/lib/auth";
import { verifyOtp } from "@/lib/otp";
import { setSession } from "@/lib/session";
import { cookies } from "next/headers";
import { GOOGLE_PENDING_COOKIE, unseal } from "@/lib/google";
import { deviceId } from "@/lib/p2/device";

/**
 * Step one of registering as a vendor or an NGO: verify the phone number with a one-time code (a real text message; the fixed demo code 123456 only in demo mode) and create the account.
 * The application itself (the verification questions) follows on /v/onboarding or /n/onboarding, and an admin verifies it. A number that already has an account is told so.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ name?: string; phone: string; otp: string; role: string; google?: boolean }>(req);
    const phone = String(b.phone ?? "");
    if (!/^\+?\d[\d\s]{9,14}$/.test(phone)) throw new RuleError("phone_invalid", "Enter a valid phone number.");
    if (b.role !== "vendor" && b.role !== "ngo") throw new RuleError("role_invalid", "Only vendors and NGOs register here.");
    await checkAccountRules({ phone, role: b.role, mode: "register" });
    await verifyOtp(phone, String(b.otp ?? ""));
    // registering with Google: the identity Google proved earlier (signed cookie, for this side only) joins the phone number that was just proved
    const jar = await cookies();
    const g = b.google ? unseal<{ sub: string; email: string; name: string; role: string }>(jar.get(GOOGLE_PENDING_COOKIE)?.value) : null;
    if (b.google && (!g || g.role !== b.role)) throw new RuleError("google_expired", "Your Google sign-in timed out. Start again with Google.", 400);
    const { profile, home } = await registerAccount({ name: b.name || g?.name, phone, role: b.role, ...(g ? { email: g.email, googleSub: g.sub } : {}) });
    if (g) jar.delete(GOOGLE_PENDING_COOKIE);
    await setSession(profile.id, profile);
    await deviceId();
    return { id: profile.id, role: profile.role, home };
  });
}
