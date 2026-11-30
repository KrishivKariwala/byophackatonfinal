import { handle } from "@/lib/api";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { geocode } from "@/lib/geocode";
import { rateLimit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/** GET ?q=<address>: up to five places for it (signed-in vendors, NGOs and admins only; used by the "find this address on the map" step of registration). */
export async function GET(req: Request) {
  return handle(async () => {
    const a = await getActor();
    if (!a || !["vendor", "ngo", "admin"].includes(a.role)) throw new RuleError("unauthenticated", "Please sign in.", 401);
    rateLimit(`geocode:${a.id}`, 20, 10 * 60_000);
    const q = new URL(req.url).searchParams.get("q") ?? "";
    return { results: await geocode(q) };
  });
}
