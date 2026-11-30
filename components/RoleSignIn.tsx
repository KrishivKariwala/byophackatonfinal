"use client";
import { markStaticArrival } from "@/lib/arrival";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, HeartHandshake, MapPin, Store } from "lucide-react";
import { api } from "./client";
import { useT } from "./I18n";

gsap.registerPlugin(useGSAP);

type Role = "customer" | "vendor" | "ngo";

/** Each side keeps the colour of its slice on the plate, so the screen feels like the slice you just clicked. */
const THEME: Record<Role, { panel: string; Icon: typeof MapPin; chip: string }> = {
  customer: { panel: "bg-tomato text-cream", Icon: MapPin, chip: "bg-cream text-tomato" },
  vendor: { panel: "bg-peach text-burgundy", Icon: Store, chip: "bg-burgundy text-peach" },
  ngo: { panel: "bg-burgundy text-peach", Icon: HeartHandshake, chip: "bg-peach text-burgundy" },
};

export interface SignInConfig {
  /** the code is the fixed demo code (no SMS provider is set up) */ otpDemo: boolean;
  /** Google sign-in is set up */ google: boolean;
  /** the demo "Skip" shortcut and demo accounts exist (demo mode only) */ skip: boolean;
  mode: "signin" | "register";
  /** why we came back from Google, or from somewhere else, with a message */ notice?: string; theirs?: string;
  /** a vendor / NGO that proved a Google identity and now has to prove a phone number */ pendingGoogle?: { name: string; email: string } | null;
}

const NOTICE_KEYS: Record<string, string> = {
  google_off: "rs.n.google_off", google_cancelled: "rs.n.google_cancelled", google_failed: "rs.n.google_failed", google_email: "rs.n.google_email", rate_limited: "rs.n.rate_limited",
  already_registered: "rerr.already_registered", no_account: "rerr.no_account", no_account_customer: "rerr.no_account_customer",
};
const CODE_FAILS = ["otp_wrong", "otp_expired", "otp_locked", "otp_missing"];

export function RoleSignIn({ role, actor, skipName, next, refCode, cfg }: { role: Role; actor: { name: string; role: string } | null; skipName: string; next?: string; refCode?: string; cfg: SignInConfig }) {
  const [referral, setReferral] = useState(refCode ?? "");
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const { t } = useT();
  const th = THEME[role];
  const label = t(`rs.label.${role}`);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [name, setName] = useState(cfg.pendingGoogle?.name ?? "");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [errCode, setErrCode] = useState<string | null>(null);
  const [simulated, setSimulated] = useState(cfg.otpDemo);
  const [wait, setWait] = useState(0); // seconds until a new code can be asked for
  const [mode, setMode] = useState<"signin" | "register">(cfg.pendingGoogle ? "register" : cfg.mode);
  const reg = mode === "register";
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const notice = cfg.notice && NOTICE_KEYS[cfg.notice] ? t(NOTICE_KEYS[cfg.notice], { role: cfg.theirs ? t(`rs.label.${cfg.theirs}`) : "" }) : null;
  const googleHref = `/api/auth/google/start?role=${role}&mode=${mode}${next ? `&next=${encodeURIComponent(next)}` : ""}`;

  useEffect(() => { if (wait <= 0) return; const h = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(h); }, [wait]);

  // Android can read the text message and hand the code over by itself (Web OTP); other phones offer it above the keyboard (autocomplete="one-time-code")
  const verifyRef = useRef<(code: string) => void>(() => {});
  useEffect(() => {
    if (step !== "otp" || cfg.otpDemo || typeof window === "undefined" || !("OTPCredential" in window)) return;
    const ac = new AbortController();
    (navigator.credentials as unknown as { get: (o: unknown) => Promise<{ code?: string } | null> }).get({ otp: { transport: ["sms"] }, signal: ac.signal }).then((c) => { if (c?.code) { setOtp(c.code); verifyRef.current(c.code); } }).catch(() => undefined);
    return () => ac.abort();
  }, [step, cfg.otpDemo]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".rs-panel", { clipPath: "inset(0 100% 0 0)", duration: 0.7, ease: "power4.inOut" })
          .from(".rs-word", { yPercent: 40, opacity: 0, duration: 0.6 }, 0.25)
          .from(".rs-fade", { y: 18, opacity: 0, duration: 0.5, stagger: 0.07 }, 0.35)
          .from(".rs-card", { y: 24, opacity: 0, duration: 0.55 }, 0.3);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const finish = (home: string) => { router.push(next ?? home); router.refresh(); };
  const fail = (e: unknown) => {
    const msg = (e as Error).message, code = (e as { code?: string }).code ?? null;
    setErr(msg); setErrCode(code);
    if (code === "already_registered" || code === "no_account" || code === "no_account_customer" || code === "name_required") { setStep("phone"); setOtp(""); }
    if (code === "name_required") setTimeout(() => nameRef.current?.focus(), 0);
  };

  /** "Send me a code": the server first checks the account rules (nothing is sent for an impossible request), then sends a real text message. */
  const sendCode = async () => {
    if (busy) return;
    setBusy(true); setErr(null); setErrCode(null);
    try {
      const r = await api<{ simulated: boolean; resendAfterSeconds: number }>("/api/auth/otp/send", { phone, role, mode });
      setSimulated(r.simulated); setWait(r.resendAfterSeconds ?? 0); setOtp(""); setStep("otp");
    } catch (e) {
      fail(e);
      const left = (e as { code?: string }).code === "otp_too_soon" ? Number(/(\d+)/.exec((e as Error).message)?.[1] ?? 0) : 0;
      if (left) { setWait(left); setStep("otp"); }
    } finally { setBusy(false); }
  };

  const verify = async (code = otp) => {
    if (busy || code.length !== 6) return;
    setBusy(true); setErr(null); setErrCode(null);
    try {
      const path = reg && role !== "customer" ? "/api/auth/register" : "/api/auth/signup";
      const r = await api<{ home: string }>(path, { name, phone, otp: code, role, mode, referralCode: role === "customer" && reg ? referral : undefined, google: cfg.pendingGoogle ? true : undefined });
      finish(r.home);
    } catch (e) {
      const c = (e as { code?: string }).code ?? "";
      fail(e);
      if (CODE_FAILS.includes(c)) { setOtp(""); setErr(`${t(reg ? "rs.signupFailed" : "rs.signinFailed")} ${(e as Error).message}`); }
    } finally { setBusy(false); }
  };
  verifyRef.current = verify;

  const skip = async () => {
    setBusy(true); setErr(null);
    try { const r = await api<{ home: string }>("/api/auth/skip", { role }); finish(r.home); }
    catch (e) { setErr((e as Error).message); setBusy(false); }
  };

  return (
    <div ref={root} className="rs-root -mb-16 grid min-h-[calc(100svh-190px)] lg:grid-cols-2">
      {/* ------------------------------------------------ left: the slice you picked */}
      <section className={`rs-panel relative flex flex-col items-center justify-center overflow-hidden px-6 pb-12 pt-24 text-center sm:px-10 lg:py-14 ${th.panel}`} aria-label={t("rs.signInAs", { role: label })}>
        {/* the back button is pinned to the corner so the text group below sits in the true centre of the panel.
            The animated element is a plain wrapper: a CSS opacity transition on the link itself would fight GSAP's fade. */}
        <div className="rs-fade absolute left-6 top-6 sm:left-10 sm:top-8">
          <Link href="/" onClick={markStaticArrival} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-current px-4 text-sm font-semibold transition hover:bg-black/10">
            <ArrowLeft size={16} aria-hidden="true" />{t("rs.pickOther")}
          </Link>
        </div>
        <div className="flex w-full flex-col items-center gap-4 text-center">
          <span className={`rs-fade inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${th.chip}`}><th.Icon size={14} aria-hidden="true" />{t("rs.side", { role: label })}</span>
          <p className="rs-word display text-[26vw] leading-[0.85] sm:text-[14rem] lg:text-[11rem] xl:text-[13rem]" aria-hidden="true">{t(`rs.word.${role}`)}</p>
          <h1 className="rs-fade display text-3xl leading-tight sm:text-4xl">{t(`rs.title.${role}`)}</h1>
          <p className="rs-fade mx-auto max-w-md text-sm font-semibold">{t(`rs.sub.${role}`)}</p>
        </div>
      </section>

      {/* ------------------------------------------------ right: sign in or create an account */}
      <section className="flex items-center justify-center bg-logobg px-4 py-10 sm:px-8">
        <div className="rs-card card flex w-full max-w-md flex-col gap-4 p-6">
          <div role="group" aria-label={t("reg.tabs")} className="grid grid-cols-2 gap-1 rounded-xl bg-sand p-1">
            {(["signin", "register"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setStep("phone"); setOtp(""); setErr(null); setErrCode(null); }}
                className={`min-h-[44px] rounded-lg px-3 text-sm font-bold transition ${mode === m ? "bg-white text-tomato shadow-sm" : "text-muted hover:text-ink"}`}>{t(m === "signin" ? "reg.tab.signIn" : "reg.tab.register")}</button>
            ))}
          </div>
          <div>
            <h2 className="editorial text-3xl">{reg ? t("reg.title", { role: label }) : t("rs.signInAs", { role: label })}</h2>
            <p className="mt-1 text-sm text-muted">{reg && step === "phone" ? (role === "customer" ? t("rs.createIntro") : t("reg.intro.short")) : step === "phone" ? t("rs.enterPhone") : t("rs.enterCode", { phone })}</p>
          </div>

          {notice && <p role="status" className="rounded-xl bg-cream p-3 text-xs font-semibold text-burgundy">{notice}</p>}
          {cfg.pendingGoogle && <p role="status" className="rounded-xl bg-cream p-3 text-xs font-semibold text-burgundy">{t("rs.googleAs", { name: cfg.pendingGoogle.name, email: cfg.pendingGoogle.email })}</p>}

          {actor && actor.role !== role && (
            <p role="status" className="rounded-xl bg-cream p-3 text-xs font-semibold text-burgundy">
              {t("rs.switching", { name: actor.name.split(" (")[0], from: t(`rs.label.${actor.role === "customer" || actor.role === "vendor" || actor.role === "ngo" ? actor.role : "customer"}`), to: label })}
            </p>
          )}

          {step === "phone" ? (
            <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (phoneOk && !(reg && name.trim().length < 2)) sendCode(); }}>
              {reg && (
                <label className="label">{t("reg.name")}
                  <input ref={nameRef} className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
                </label>
              )}
              <label className="label">{t("rs.mobile")}
                <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxx xxxxx" inputMode="tel" autoComplete="tel" autoFocus />
              </label>
              {role === "customer" && reg && (
                <label className="label">{t("rs.referral")} <span className="font-normal">{t("rs.optionalFirst")}</span>
                  <input className="input uppercase tracking-widest" value={referral} onChange={(e) => setReferral(e.target.value)} maxLength={16} autoComplete="off" />
                </label>
              )}
              <button className="btn-primary !min-h-[48px]" disabled={busy || !phoneOk || (reg && name.trim().length < 2)}>{busy ? t("rs.sending") : t("rs.sendCode")} <ArrowRight size={16} aria-hidden="true" /></button>
            </form>
          ) : (
            <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); verify(); }}>
              {simulated
                ? <p className="rounded-lg bg-cream p-2 text-xs text-burgundy">{t("rs.demoCode1")} <b>123456</b>{t("rs.demoCode2")}</p>
                : <p className="rounded-lg bg-cream p-2 text-xs text-burgundy">{t("rs.codeSent", { phone })}</p>}
              <label className="label">{t("rs.code")}
                <input className="input tracking-[0.4em]" value={otp} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setOtp(v); if (v.length === 6 && !busy) setTimeout(() => verifyRef.current(v), 0); }} inputMode="numeric" maxLength={6} autoComplete="one-time-code" autoFocus />
              </label>
              <button className="btn-primary !min-h-[48px]" disabled={busy || otp.length !== 6}>{busy ? t("rs.checking") : reg ? t("reg.verifyCreate") : t("rs.verify")}</button>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" className="btn-quiet" onClick={() => { setStep("phone"); setOtp(""); setErr(null); setErrCode(null); }}>{t("rs.otherNumber")}</button>
                {!simulated && <button type="button" className="btn-quiet" disabled={busy || wait > 0} onClick={sendCode}>{wait > 0 ? t("rs.resendIn", { n: wait }) : t("rs.resend")}</button>}
              </div>
            </form>
          )}

          {reg && <p className="text-center text-xs text-muted">{t("legal.agree")} <Link className="font-semibold underline" href="/terms">{t("legal.terms")}</Link> · <Link className="font-semibold underline" href="/privacy">{t("legal.privacy")}</Link></p>}

          {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
          {err && (errCode === "no_account" || errCode === "no_account_customer") && <button type="button" className="btn-outline !min-h-[48px]" onClick={() => { setMode("register"); setErr(null); setErrCode(null); }}>{t("reg.registerInstead")}</button>}
          {err && errCode === "already_registered" && <button type="button" className="btn-outline !min-h-[48px]" onClick={() => { setMode("signin"); setErr(null); setErrCode(null); }}>{t("reg.signInInstead")}</button>}

          {cfg.google && !cfg.pendingGoogle && (
            <>
              <div className="flex items-center gap-3 text-xs text-muted" aria-hidden="true"><span className="h-px flex-1 bg-line" />{t("rs.or")}<span className="h-px flex-1 bg-line" /></div>
              <a href={googleHref} className="btn-outline !min-h-[48px] justify-center gap-3" data-testid="google-button">
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
                {reg ? t("rs.googleCreate") : t("signin.google")}
              </a>
            </>
          )}

          {cfg.skip && (
            <>
              <div className="flex items-center gap-3 text-xs text-muted" aria-hidden="true"><span className="h-px flex-1 bg-line" />{t("rs.or")}<span className="h-px flex-1 bg-line" /></div>
              <div className="flex flex-col gap-1.5">
                <button type="button" onClick={skip} disabled={busy} className="btn-outline !min-h-[48px]">
                  {t("rs.skip", { role: label })}
                </button>
                <p className="text-center text-[11px] text-muted">{t("rs.skipNote", { name: skipName })}</p>
              </div>
              <Link href="/signin?all=1" className="text-center text-xs font-semibold text-muted underline">{t("rs.moreAccounts")}</Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
