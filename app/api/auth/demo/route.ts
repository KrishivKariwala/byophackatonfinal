import { handle, body } from "@/lib/api";
import { pgEnabled } from "@/lib/pg/db";
import { toUuid } from "@/lib/pg/uuid";
import { RuleError } from "@/lib/rules";
import { readDb } from "@/lib/store";
import { demoSignInBlocked, homeFor } from "@/lib/auth";
import { kitchenEnabled } from "@/lib/kitchen-themes";
import { setAdminProof, setSession } from "@/lib/session";
import { adminLocked, checkAdminPasscode } from "@/lib/admin-lock";
import { clientKey } from "@/lib/signin";
import { requireDemoAccess } from "@/lib/demo-gate";

// Demo sign-in / role switching. Only in demo mode, only for demo-labelled profiles. On the live site they need the access code; the admin needs the admin passcode.
export async function POST(req: Request) {
  return handle(async () => {
    if (process.env.DATA_MODE && process.env.DATA_MODE !== "demo") throw new RuleError("forbidden", "Demo sign-in is disabled.", 403, undefined, "forbidden_demo_sign_disabled");
    const { userId, passcode } = await body<{ userId: string; passcode?: string }>(req);
    if (demoSignInBlocked(String(userId))) throw new RuleError("not_found", "Demo user not found.", 404, undefined, "not_found_demo_user_not"); // test version: only the restaurant owner is a demo vendor
    // the demo people have readable ids ("u_priya"); on the database store the same ids map to fixed uuids
    const wanted = pgEnabled() ? toUuid(String(userId)) : userId;
    const db = await readDb();
    const p = db.profiles.find((x) => x.id === wanted && x.demo && !x.deletedAt);
    if (!p) throw new RuleError("not_found", "Demo user not found.", 404, undefined, "not_found_demo_user_not");
    if (p.role === "admin" && adminLocked()) { checkAdminPasscode(passcode, clientKey(req.headers)); await setAdminProof(p.id); } // the passcode is the admin's own key
    else await requireDemoAccess(); // every other demo account: the access code first (lib/demo-gate.ts)
    await setSession(p.id);
    // TEST VERSION ONLY: vendors land at their restaurant's door. On the live site the answer stays as it always was.
    return { id: p.id, role: p.role, ...(kitchenEnabled() ? { home: homeFor(db, p) } : {}) };
  });
}
