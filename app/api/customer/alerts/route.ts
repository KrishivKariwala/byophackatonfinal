import { handle, body } from "@/lib/api";
import { sweep } from "@/lib/services";
import { readDb } from "@/lib/store";
import { getActor } from "@/lib/session";
import { RuleError } from "@/lib/rules";
import { cleanWishes } from "@/lib/consumer/wish";
import { evaluateWishes } from "@/lib/consumer/alerts";

export const dynamic = "force-dynamic";

/** Checks the customer's alerts (sent from their phone, where they are kept) against what is on offer now. Customers only; nothing is stored. */
export async function POST(req: Request) {
  return handle(async () => {
    const a = await getActor();
    if (!a || a.role !== "customer") throw new RuleError("forbidden", "Customers only.", 403, undefined, "forbidden_customers_only");
    await sweep();
    const b = await body<{ wishes?: unknown }>(req);
    return await evaluateWishes(await readDb(), a, cleanWishes(b.wishes));
  });
}
