import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { getRequestView, resubmitRestaurantRequest, withdrawRestaurantRequest, type RequestInput } from "@/lib/restaurant-requests";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** GET: one request with its chat (admins, or the vendor account it belongs to). PATCH: the vendor fixes it after "Needs info" and sends it in again. DELETE: the vendor withdraws it. */
export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const a = await getActor();
    if (!a) throw new RuleError("unauthenticated", "Please sign in.", 401);
    return await getRequestView(a, (await params).id);
  });
}
export async function PATCH(req: Request, { params }: Ctx) {
  return handle(async () => { const b = await body<{ request: RequestInput; note?: string }>(req); return resubmitRestaurantRequest(await getActor(), (await params).id, b.request, b.note); });
}
export async function DELETE(_req: Request, { params }: Ctx) {
  return handle(async () => withdrawRestaurantRequest(await getActor(), (await params).id));
}
