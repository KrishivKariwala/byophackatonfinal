import { handle, body } from "@/lib/api";
import { changePassword } from "@/lib/account";
import { getActor, setSession } from "@/lib/session";

/** POST { current, next }: change the password. Other browsers are signed out; this one gets a fresh session. */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ current: string; next: string }>(req);
    const me = await changePassword(await getActor(), b.current, b.next);
    await setSession(me.id);
    return true;
  });
}
