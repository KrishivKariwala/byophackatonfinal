import { handle, body } from "@/lib/api";
import { RuleError } from "@/lib/rules";
import { clientKey, registerWithPassword } from "@/lib/signin";
import { setSession } from "@/lib/session";
import { deviceId } from "@/lib/p2/device";

/**
 * Step one of registering as a restaurant (vendor) or a charity (NGO): create the account with a mobile number and a password. The application itself
 * (the verification questions) follows on /v/onboarding or /n/onboarding, and an admin verifies it before they can list or collect food.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ name?: string; phone: string; password: string; role: string }>(req);
    if (b.role !== "vendor" && b.role !== "ngo") throw new RuleError("role_invalid", "Only vendors and NGOs register here.");
    const { profile, home } = await registerWithPassword({ name: b.name, phone: b.phone, password: b.password, role: b.role, who: clientKey(req.headers) });
    await setSession(profile.id, profile);
    await deviceId();
    return { id: profile.id, role: profile.role, home };
  });
}
