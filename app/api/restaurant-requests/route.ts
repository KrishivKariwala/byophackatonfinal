import { handle, body } from "@/lib/api";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { listRequests, submitRestaurantRequest, type RequestInput } from "@/lib/restaurant-requests";

export const dynamic = "force-dynamic";

/** GET: a vendor's own restaurant requests, or every request for an admin. POST: a vendor sends in a new request (it waits for an admin). */
export async function GET() {
  return handle(async () => {
    const a = await getActor();
    if (!a || (a.role !== "vendor" && a.role !== "admin")) throw new RuleError("forbidden", "Your account cannot do this.", 403);
    return await listRequests(a);
  });
}
export async function POST(req: Request) {
  return handle(async () => submitRestaurantRequest(await getActor(), await body<RequestInput>(req)));
}
