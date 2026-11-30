import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { checkAccountRules } from "@/lib/auth";
import { clientKey, otpMode, sendOtp } from "@/lib/otp";
import { rateLimit } from "@/lib/ratelimit";

/**
 * Step one of signing in or creating an account by phone: "send me a code". The account rules are checked FIRST, so nothing is sent for an impossible request:
 * creating an account with a number that already has one says "you already have an account", signing in with a number that has none says so.
 * Then a real 6-digit code is sent by text (lib/otp.ts). Without an SMS provider the app is in demo mode and nothing is sent (the answer says mode: "demo").
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ phone: string; role: string; mode: "signin" | "register" }>(req);
    if (b.mode !== "signin" && b.mode !== "register") throw new RuleError("mode_invalid", "Choose sign in or create account.");
    const key = clientKey(req.headers);
    rateLimit(`otp-send:${key}`, 12, 10 * 60_000); // a second, cheap guard in front of the database counts
    await checkAccountRules({ phone: String(b.phone ?? ""), role: String(b.role ?? ""), mode: b.mode });
    const r = await sendOtp({ phone: String(b.phone ?? ""), purpose: b.mode, role: b.role, ipHash: key });
    return { mode: r.mode, resendAfterSeconds: r.resendAfterSeconds, expiresInSeconds: r.expiresInSeconds, simulated: otpMode() === "demo" };
  });
}
