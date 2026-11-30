"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { StatusPill } from "@/components/bits";
import { useT } from "@/components/I18n";
import { tOr } from "@/components/i18n-helpers";

type Persona = { id: string; name: string; role: string; org?: string; status?: string };
const HOME: Record<string, string> = { customer: "/c", vendor: "/v", ngo: "/n", admin: "/admin" };

export function SignInClient({ personas }: { personas: Persona[] }) {
  const router = useRouter();
  const { t } = useT();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [adminAsk, setAdminAsk] = useState<string | null>(null); // the admin account asked for its passcode
  const [passcode, setPasscode] = useState("");

  const go = async (fn: () => Promise<{ role: string; home?: string }>, admin?: string) => {
    setBusy(true);
    setErr(null);
    try {
      const r = await fn();
      if (r.home) router.replace(r.home); else router.push(HOME[r.role]); // (restaurant home: replace, so the browser Back button cannot return to this page)
      router.refresh();
    } catch (e) {
      const code = (e as Error & { code?: string }).code;
      if (admin && code?.startsWith("admin_passcode")) setAdminAsk(admin);
      if (code !== "admin_passcode") setErr((e as Error).message); // (the passcode box says what is wanted)
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {personas.length > 0 && <section className="card p-5" aria-labelledby="demo-h">
        <h2 id="demo-h" className="editorial text-2xl">{t("signin.demoTitle")}</h2>
        <p className="mb-3 text-xs text-muted">{t("signin.demoHelp")}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {personas.map((p) => (
            <li key={p.id}>
              <button disabled={busy} onClick={() => go(() => api("/api/auth/demo", { userId: p.id }), p.role === "admin" ? p.id : undefined)} className="flex w-full flex-col items-start gap-1 rounded-xl border-2 border-line bg-white p-3 text-left hover:border-tomato">
                <span className="text-[11px] font-bold uppercase tracking-wider text-tomato">{tOr(t, `signin.role.${p.role}`, p.role)}</span>
                <span className="text-sm font-semibold">{p.name}</span>
                {p.org && <span className="text-xs text-muted">{p.org}</span>}
                {p.status && <StatusPill status={p.status} />}
              </button>
            </li>
          ))}
        </ul>
        {adminAsk && (
          <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); go(() => api("/api/auth/demo", { userId: adminAsk, passcode }), adminAsk); }}>
            <label className="label !mb-0 min-w-[200px] flex-1">{t("signin.adminPass")}<input className="input" type="password" autoComplete="current-password" autoFocus value={passcode} onChange={(e) => setPasscode(e.target.value)} /></label>
            <button type="submit" className="btn-primary !min-h-[44px]" disabled={busy || !passcode}>{t("signin.adminPassGo")}</button>
          </form>
        )}
        {err && adminAsk && <p role="alert" className="mt-2 text-sm font-semibold text-tomato">{err}</p>}
      </section>}

      <section className="card flex flex-col gap-3 p-5" aria-labelledby="new-h">
        <h2 id="new-h" className="editorial text-2xl">{t("signin.newTitle")}</h2>
        <p className="text-sm text-muted">{t("signin.pickSide")}</p>
        <ul className="grid gap-2 sm:grid-cols-3">
          {(["customer", "vendor", "ngo"] as const).map((r) => (
            <li key={r}><Link href={`/signin?role=${r}&mode=register`} className="flex min-h-[48px] items-center justify-center rounded-xl border-2 border-line bg-white p-3 text-center text-sm font-bold text-burgundy hover:border-tomato">{t(`signin.role.${r}`)}</Link></li>
          ))}
        </ul>
        <p className="text-[11px] text-muted">{t("signin.adminNote")}</p>
        {err && !adminAsk && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
      </section>
    </div>
  );
}
