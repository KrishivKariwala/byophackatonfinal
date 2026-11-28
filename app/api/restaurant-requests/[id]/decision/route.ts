import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { decideRestaurantRequest, type RequestDecision } from "@/lib/restaurant-requests";

export const dynamic = "force-dynamic";

/** POST { decision: "approve" | "needs_info" | "reject", note }: admins only. Approving creates the restaurant's first outlet. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => { const b = await body<{ decision: RequestDecision; note?: string }>(req); return decideRestaurantRequest(await getActor(), (await params).id, b.decision, b.note); });
}
