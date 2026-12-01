import { handle, body } from "@/lib/api";
import { changePhone } from "@/lib/account";
import { getActor } from "@/lib/session";

/** POST { phone, password }: change the sign-in number. The current password is asked for. */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ phone: string; password: string }>(req);
    return changePhone(await getActor(), String(b.phone ?? ""), b.password);
  });
}
