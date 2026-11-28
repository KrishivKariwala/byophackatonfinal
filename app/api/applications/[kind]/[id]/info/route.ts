import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { requestMoreInfo } from "@/lib/applications";

export const dynamic = "force-dynamic";

/** POST { note }: an admin asks the applicant for more details. Approving and rejecting stay on /api/admin/approve. */
export async function POST(req: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  return handle(async () => {
    const { kind, id } = await params;
    if (kind !== "vendor" && kind !== "ngo") throw new RuleError("not_found", "Application not found.", 404);
    return requestMoreInfo(await getActor(), kind, id, (await body<{ note?: string }>(req)).note ?? "");
  });
}
