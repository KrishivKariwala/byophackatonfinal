import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { normalizePhone, registerApplicantAccount } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { setSession } from "@/lib/session";
import { deviceId } from "@/lib/p2/device";

/**
 * Step one of registering as a vendor or an NGO: verify the phone number with a one-time code (simulated in demo mode: 123456) and create the account.
 * The application itself (the verification questions) follows on /v/onboarding or /n/onboarding, and an admin verifies it. Rate limited per number.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ name?: string; phone: string; otp: string; role: string }>(req);
    if (!/^\+?\d[\d\s]{9,14}$/.test(b.phone || "")) throw new RuleError("phone_invalid", "Enter a valid phone number.");
    rateLimit(`otp:${normalizePhone(b.phone)}`, 8, 10 * 60_000);
    if (b.otp !== "123456") throw new RuleError("otp_invalid", "Incorrect code. In demo mode the code is 123456.");
    const { profile, home } = await registerApplicantAccount({ name: b.name, phone: b.phone, role: b.role });
    await setSession(profile.id, profile);
    await deviceId();
    return { id: profile.id, role: profile.role, home };
  });
}
