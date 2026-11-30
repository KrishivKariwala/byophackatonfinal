import { handle, body } from "@/lib/api";
import { finishPhoneChange } from "@/lib/account";
import { getActor } from "@/lib/session";

/** POST { phone, otp }: the code proves the new number is yours; it becomes your sign-in number. */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ phone: string; otp: string }>(req);
    return finishPhoneChange(await getActor(), String(b.phone ?? ""), String(b.otp ?? ""));
  });
}
