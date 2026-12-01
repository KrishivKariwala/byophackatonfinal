import { handle, body } from "@/lib/api";
import { closeAccount } from "@/lib/account";
import { clearSession, getActor } from "@/lib/session";

/** POST { confirm: "DELETE", password }: close your own account and sign out. */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body<{ confirm: string; password: string }>(req);
    await closeAccount(await getActor(), b.confirm, b.password);
    await clearSession();
    return true;
  });
}
