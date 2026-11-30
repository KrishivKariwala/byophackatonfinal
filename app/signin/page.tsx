import { redirect } from "next/navigation";
import { readDb } from "@/lib/store";
import { getActor } from "@/lib/session";
import { OTHER_DEMO_VENDORS, SELF_ROLES, homeFor, skipPersonaFor, type SelfRole } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { RoleSignIn } from "@/components/RoleSignIn";
import { SignInClient } from "./SignInClient";
import { getT } from "@/lib/i18n/server";
import { pgEnabled } from "@/lib/pg/db";
import { cookies } from "next/headers";
import { GOOGLE_PENDING_COOKIE, googleConfigured, unseal } from "@/lib/google";
import { otpMode } from "@/lib/otp";
import { toUuid } from "@/lib/pg/uuid";
import { kitchenEnabled } from "@/lib/kitchen-themes";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("title.signin") };
}

export default async function SignIn({ searchParams }: { searchParams: Promise<{ role?: string; all?: string; switch?: string; next?: string; ref?: string; mode?: string; notice?: string; theirs?: string; google?: string }> }) {
  const sp = await searchParams;
  const { t } = await getT();
  const db = await readDb();
  // the demo people have readable ids ("u_priya"); on the database store the same ids map to fixed uuids
  const pid = (id: string) => (pgEnabled() ? toUuid(id) : id);
  const label = (id: string) => {
    const p = db.profiles.find((x) => x.id === id);
    const v = db.vendors.find((x) => x.ownerId === id);
    const n = db.ngos.find((x) => x.ownerId === id);
    return { id, name: p?.name ?? id, role: p?.role ?? "customer", org: v?.businessName ?? n?.orgName, status: v?.status ?? n?.status };
  };

  // A plate slice sends ?role=customer|vendor|ngo: show that side's own sign-in.
  const role = SELF_ROLES.includes(sp.role as SelfRole) && !sp.all ? (sp.role as SelfRole) : null;
  if (role) {
    const actor = await getActor();
    const next = /^\/join\/[\w-]{10,}$/.test(sp.next ?? "") ? sp.next! : undefined; // only invite links may be returned to
    if (actor && actor.role === role && !sp.switch) redirect(next ?? homeFor(db, actor)); // already signed in on this side: go straight there
    const skip = label(pid(skipPersonaFor(role)));
    const skipName = skip.org ? `${skip.name.split(" (")[0]} · ${skip.org}` : skip.name.split(" (")[0];
    // a vendor or NGO that proved a Google identity and now has to prove a phone number (the identity waits in a signed cookie)
    const pend = sp.google ? unseal<{ name: string; email: string; role: string }>((await cookies()).get(GOOGLE_PENDING_COOKIE)?.value) : null;
    const pendingGoogle = pend && pend.role === role ? { name: pend.name, email: pend.email } : null;
    const cfg = {
      otpDemo: otpMode() === "demo", google: googleConfigured(), skip: !process.env.DATA_MODE || process.env.DATA_MODE === "demo",
      mode: (sp.mode === "register" ? "register" : "signin") as "signin" | "register", notice: sp.notice?.slice(0, 40), theirs: SELF_ROLES.includes(sp.theirs as SelfRole) ? sp.theirs : undefined, pendingGoogle,
    };
    return <RoleSignIn role={role} actor={actor ? { name: actor.name, role: actor.role } : null} skipName={skipName} next={next} refCode={/^[A-Za-z0-9]{4,16}$/.test(sp.ref ?? "") ? sp.ref!.toUpperCase() : undefined} cfg={cfg} />;
  }

  const demoOn = !process.env.DATA_MODE || process.env.DATA_MODE === "demo";
  const personas = [...(kitchenEnabled() ? ["u_paris"] : []), "u_priya", "u_arjun", "u_sana", "u_ravi", "u_mgr1", "u_staff1", "u_staff2", "u_vendor2", "u_vendor3", "u_joseph", "u_ngo2", "u_ngo4", "u_admin"].filter((id) => !(kitchenEnabled() && OTHER_DEMO_VENDORS.includes(id)))
    .map(pid)
    .filter((id) => db.profiles.some((p) => p.id === id))
    .map(label);
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Logo width={220} priority />
        <h1 className="display text-5xl text-tomato">{t("signin.title")}</h1>
        <p className="text-sm text-muted">
          {otpMode() === "demo" ? <>{t("signin.intro1")} <b>123456</b>{t("signin.intro2")}</> : t("signin.introReal")}
        </p>
      </div>
      <SignInClient personas={demoOn ? personas : []} />
    </div>
  );
}
