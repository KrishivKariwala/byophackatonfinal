import { handle, body } from "@/lib/api";
import { renameAccount } from "@/lib/account";
import { getActor } from "@/lib/session";

/** POST { name }: change the name on your own account. */
export async function POST(req: Request) {
  return handle(async () => renameAccount(await getActor(), (await body<{ name: string }>(req)).name));
}
