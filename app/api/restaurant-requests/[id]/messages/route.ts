import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { postRequestMessage } from "@/lib/restaurant-requests";

export const dynamic = "force-dynamic";

/** POST { text, attachments }: a message in the request's chat, from the vendor account or an admin. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => postRequestMessage(await getActor(), (await params).id, await body<{ text?: string; attachments?: string[] }>(req)));
}
