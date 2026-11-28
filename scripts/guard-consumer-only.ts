/**
 * Guard for the consumer phases: a change made for customers must not touch the vendor or NGO side. Looks at every file changed since a base commit (default HEAD,
 * plus anything not yet committed) and FAILS if one of them belongs to the vendor, NGO, admin or registration side. Shared files (the header, footer, translations,
 * the stylesheet) are allowed and listed so they can be reviewed: each of them has to be a change that only takes effect on /c pages or adds new keys.
 * Usage: npx tsx scripts/guard-consumer-only.ts [baseRef]
 */
import { execSync } from "node:child_process";

const base = process.argv[2] || "HEAD";
const FORBIDDEN = [
  "app/v/", "app/n/", "app/admin/", "app/api/vendor/", "app/api/ngo/", "app/api/admin/", "app/api/applications/", "app/api/restaurant-requests/", "app/api/auth/register/",
  "components/kitchen/", "components/registration/", "components/restaurant-requests/", "components/RoleSignIn.tsx", "components/OnboardingForm.tsx", "components/ScheduleManager.tsx",
  "lib/vendor.ts", "lib/admin.ts", "lib/applications.ts", "lib/application-fields.ts", "lib/restaurant-requests.ts", "lib/kitchen-themes.ts", "lib/seed-kitchen.ts", "supabase/migrations/",
];
const SHARED = ["components/Footer.tsx", "components/HeaderBar.tsx", "components/TestRibbon.tsx", "app/globals.css", "lib/session.ts", "lib/services.ts", "lib/store.ts", "lib/types.ts", "scripts/security-check.ts", "package.json"];
const out = execSync(`git status --porcelain --untracked-files=all && git diff --name-only ${base}`, { encoding: "utf8" });
const files = [...new Set(out.split("\n").map((l) => l.replace(/^.{2} /, "").replace(/^"|"$/g, "").trim()).filter(Boolean))];
const touched = files.filter((f) => FORBIDDEN.some((p) => f === p || f.startsWith(p)));
const shared = files.filter((f) => SHARED.includes(f) || f.startsWith("lib/i18n/messages/"));
console.log(`${files.length} changed files since ${base}`);
if (shared.length) console.log("shared files changed (review that each only affects /c or adds keys):\n  " + shared.join("\n  "));
if (touched.length) { console.error("FAIL: vendor / NGO / admin files changed:\n  " + touched.join("\n  ")); process.exit(1); }
console.log("OK: no vendor, NGO, admin or registration file changed.");
