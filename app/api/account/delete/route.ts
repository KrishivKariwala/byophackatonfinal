import { handle, body } from "@/lib/api";
import { closeAccount } from "@/lib/account";
import { clearSession, getActor } from "@/lib/session";

/** POST { confirm: "DELETE" }: close your own account and sign out. */
export async function POST(req: Request) {
  return handle(async () => {
    await closeAccount(await getActor(), (await body<{ confirm: string }>(req)).confirm);
    await clearSession();
    return true;
  });
}
