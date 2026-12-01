"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, HeartHandshake, KeyRound, MapPin, Store } from "lucide-react";
import { api } from "@/components/client";
import { StatusPill } from "@/components/bits";
import { PasswordInput } from "@/components/PasswordInput";
import { useT } from "@/components/I18n";
import { tOr } from "@/components/i18n-helpers";

type Persona = { id: string; name: string; role: string; org?: string; status?: string };
const HOME: Record<string, string> = { customer: "/c", vendor: "/v", ngo: "/n", admin: "/admin" };
const SIDES = [{ role: "customer", Icon: MapPin, key: "auth.sideCustomer" }, { role: "vendor", Icon: Store, key: "auth.sideVendor" }, { role: "ngo", Icon: HeartHandshake, key: "auth.sideNgo" }] as const;

const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.900-6.100a24 24 0 0 0 0 21.600l7.900-6.100z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.300 0-11.6-4.100-13.5-9.8l-7.9 6.100C6.500 42.600 14.6 48 24 48z" /></svg>
);

/** Choose a side (the real way in), or open the demo account with the access code. `adminId`: the admin signs in with the admin passcode, on its own. */
export function SignInClient({ personas, demo, demoOpen, adminId, google }: { personas: Persona[]; demo: boolean; demoOpen: boolean; adminId?: string; /** set when Google protects the demo account */ google?: { email: string | null; problem?: "denied" | "cancelled" | "failed" } }) {
  const router = useRouter();
  const { t } = useT();
  const [err, setErr] = useState<{ at: "demo" | "admin"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [passcode, setPasscode] = useState("");

  const signIn = async (userId: string, role: string, pass?: string) => {
    setBusy(true); setErr(null);
    try {
      const r = await api<{ role: string; home?: string }>("/api/auth/demo", { userId, passcode: pass });
      if (r.home) router.replace(r.home); else router.push(HOME[r.role]); // (restaurant home: replace, so the browser Back button cannot return to this page)
      router.refresh();
    } catch (e) {
      const c = (e as Error & { code?: string }).code;
      if (role === "admin" && c?.startsWith("admin_passcode")) setAdminOpen(true);
      if (c !== "admin_passcode") setErr({ at: role === "admin" ? "admin" : "demo", text: (e as Error).message }); // (the passcode box says what is wanted)
    } finally { setBusy(false); }
  };

  const unlock = async () => {
    setBusy(true); setErr(null);
    try { await api("/api/auth/demo-access", { code }); setCode(""); router.refresh(); }
    catch (e) { setErr({ at: "demo", text: (e as Error).message }); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="card flex flex-col gap-3 p-5" aria-labelledby="side-h">
        <h2 id="side-h" className="editorial text-2xl">{t("auth.chooseSide")}</h2>
        <ul className="flex flex-col gap-2">
          {SIDES.map(({ role, Icon, key }) => (
            <li key={role}>
              <Link href={`/signin?role=${role}`} className="flex min-h-[64px] items-center gap-3 rounded-xl border-2 border-line bg-white p-3 transition hover:border-tomato">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-tomato"><Icon size={20} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-burgundy">{t(`signin.role.${role}`)}</span><span className="block text-xs text-muted">{t(key)}</span></span>
                <ChevronRight size={18} className="text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {demo && (
        <section id="demo" className="card flex flex-col gap-3 p-5" aria-labelledby="demo-h">
          <h2 id="demo-h" className="editorial flex items-center gap-2 text-2xl"><KeyRound size={20} className="text-tomato" aria-hidden="true" />{t("auth.demoTitle")}</h2>
          <p className="text-sm text-muted">{t("auth.demoAbout")}</p>
          {!demoOpen && google ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">{t("auth.demoGoogleOnly")}</p>
              {/* a plain link: the browser leaves for Google */}
              <a href="/api/auth/google/start" className="btn-outline !min-h-[48px] w-fit justify-center gap-3" data-testid="google-button"><GoogleMark />{t("auth.demoGoogle")}</a>
              {google.problem && <p role="alert" className="text-sm font-semibold text-tomato">{t(`auth.demoGoogle.${google.problem}`)}</p>}
            </div>
          ) : !demoOpen ? (
            <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); unlock(); }}>
              <p className="text-sm text-muted">{t("auth.demoLocked")}</p>
              <PasswordInput label={t("auth.demoCode")} value={code} onChange={setCode} autoComplete="current-password" />
              <button type="submit" className="btn-primary !min-h-[44px] w-fit" disabled={busy || !code}>{t("auth.demoGo")}</button>
            </form>
          ) : (
            <>
              {google?.email && <p role="status" className="rounded-xl bg-cream p-3 text-xs font-semibold text-burgundy">{t("auth.demoOpenedBy", { email: google.email })}</p>}
              <p className="text-xs text-muted">{t("signin.demoHelp")}</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {personas.map((p) => (
                  <li key={p.id}>
                    <button type="button" disabled={busy} onClick={() => (p.role === "admin" && adminId ? setAdminOpen(true) : signIn(p.id, p.role))} className="flex w-full flex-col items-start gap-1 rounded-xl border-2 border-line bg-white p-3 text-left hover:border-tomato disabled:opacity-60">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-tomato">{tOr(t, `signin.role.${p.role}`, p.role)}</span>
                      <span className="text-sm font-semibold">{p.name}</span>
                      {p.org && <span className="text-xs text-muted">{p.org}</span>}
                      {p.status && <StatusPill status={p.status} />}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {err?.at === "demo" && <p role="alert" className="text-sm font-semibold text-tomato">{err.text}</p>}
        </section>
      )}

      {demo && adminId && (
        <section className="flex flex-col gap-2" aria-label={t("auth.adminLink")}>
          {!adminOpen ? (
            <button type="button" className="btn-quiet !min-h-[44px] w-fit" onClick={() => setAdminOpen(true)}>{t("auth.adminLink")}</button>
          ) : (
            <form className="card flex flex-wrap items-end gap-2 p-5" onSubmit={(e) => { e.preventDefault(); signIn(adminId, "admin", passcode); }}>
              <div className="min-w-[200px] flex-1"><PasswordInput label={t("signin.adminPass")} value={passcode} onChange={setPasscode} autoComplete="current-password" autoFocus /></div>
              <button type="submit" className="btn-primary !min-h-[44px]" disabled={busy || !passcode}>{t("signin.adminPassGo")}</button>
              {err?.at === "admin" && <p role="alert" className="w-full text-sm font-semibold text-tomato">{err.text}</p>}
            </form>
          )}
        </section>
      )}
    </div>
  );
}
