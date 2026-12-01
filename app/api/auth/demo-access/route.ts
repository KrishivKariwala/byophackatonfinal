import { handle, body } from "@/lib/api";
import { openDemo } from "@/lib/demo-gate";
import { clientKey } from "@/lib/signin";

/** POST { code }: the access code opens the demo accounts in this browser for a day. Wrong codes are limited. */
export async function POST(req: Request) {
  return handle(async () => {
    await openDemo((await body<{ code: string }>(req)).code, clientKey(req.headers));
    return true;
  });
}
