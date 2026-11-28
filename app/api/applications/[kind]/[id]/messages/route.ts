import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { postApplicationMessage } from "@/lib/applications";

export const dynamic = "force-dynamic";

/** POST { text, attachments }: a message in the chat on a vendor / NGO application, from the applicant or an admin. */
export async function POST(req: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  return handle(async () => {
    const { kind, id } = await params;
    if (kind !== "vendor" && kind !== "ngo") throw new RuleError("not_found", "Application not found.", 404);
    return postApplicationMessage(await getActor(), kind, id, await body<{ text?: string; attachments?: string[] }>(req));
  });
}
