import { handle, body } from "@/lib/api";
import { startPhoneChange } from "@/lib/account";
import { clientKey } from "@/lib/otp";
import { rateLimit } from "@/lib/ratelimit";
import { getActor } from "@/lib/session";

/** POST { phone }: send a code to the number you want to change to. */
export async function POST(req: Request) {
  return handle(async () => {
    const key = clientKey(req.headers);
    rateLimit(`account-otp:${key}`, 12, 10 * 60_000);
    return startPhoneChange(await getActor(), String((await body<{ phone: string }>(req)).phone ?? ""), key);
  });
}
