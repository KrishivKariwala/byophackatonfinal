"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";

type Note = { ok: boolean; text: string } | null;
const Say = ({ note }: { note: Note }) => note && <p role={note.ok ? "status" : "alert"} className={`text-sm font-semibold ${note.ok ? "text-veg" : "text-tomato"}`}>{note.text}</p>;

export function AccountForms({ name, phone, email, role, demoCode, blockers }: { name: string; phone: string; email?: string; role: string; demoCode: boolean; blockers: string[] }) {
  const router = useRouter();
  const { t } = useT();
  const [newName, setName] = useState(name);
  const [newPhone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [nameNote, setNameNote] = useState<Note>(null);
  const [phoneNote, setPhoneNote] = useState<Note>(null);
  const [closeNote, setCloseNote] = useState<Note>(null);
  const run = async (say: (n: Note) => void, fn: () => Promise<void>) => {
    setBusy(true); say(null);
    try { await fn(); } catch (e) { say({ ok: false, text: (e as Error).message }); } finally { setBusy(false); }
  };

  return (
    <>
      <form className="card flex flex-col gap-3 p-5" aria-labelledby="acct-name-h" onSubmit={(e) => { e.preventDefault(); run(setNameNote, async () => { await api("/api/account", { name: newName }); setNameNote({ ok: true, text: t("acct.saved") }); router.refresh(); }); }}>
        <h2 id="acct-name-h" className="editorial text-2xl">{t("acct.details")}</h2>
        <label className="label">{t("acct.name")}<input className="input" value={newName} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" /></label>
        {email && <p className="text-sm text-muted">{t("acct.email", { email })}</p>}
        <button className="btn-primary !min-h-[44px] w-fit" disabled={busy || newName.trim().length < 2 || newName.trim() === name}>{t("acct.saveName")}</button>
        <Say note={nameNote} />
      </form>

      <form className="card flex flex-col gap-3 p-5" aria-labelledby="acct-phone-h" onSubmit={(e) => {
        e.preventDefault();
        run(setPhoneNote, async () => {
          if (!sent) { await api("/api/account/phone/send", { phone: newPhone }); setSent(true); setPhoneNote({ ok: true, text: t(demoCode ? "acct.codeDemo" : "acct.codeSent") }); return; }
          await api("/api/account/phone", { phone: newPhone, otp: code });
          setSent(false); setCode(""); setPhone(""); setPhoneNote({ ok: true, text: t("acct.phoneChanged") }); router.refresh();
        });
      }}>
        <h2 id="acct-phone-h" className="editorial text-2xl">{t("acct.phoneTitle")}</h2>
        <p className="text-sm text-muted" data-testid="account-phone">{phone ? t("acct.phoneNow", { phone }) : t("acct.phoneNone")}</p>
        <label className="label">{t("acct.phoneNew")}<input className="input" type="tel" inputMode="tel" autoComplete="tel" value={newPhone} disabled={sent} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxx xxxxx" /></label>
        {sent && <label className="label">{t("acct.code")}<input className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoFocus /></label>}
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary !min-h-[44px]" disabled={busy || (sent ? code.length !== 6 : newPhone.trim().length < 10)}>{t(sent ? "acct.confirmCode" : "acct.sendCode")}</button>
          {sent && <button type="button" className="btn-quiet !min-h-[44px]" onClick={() => { setSent(false); setCode(""); setPhoneNote(null); }}>{t("common.back")}</button>}
        </div>
        <Say note={phoneNote} />
      </form>

      <form className="card flex flex-col gap-3 border-tomato p-5" aria-labelledby="acct-close-h" onSubmit={(e) => { e.preventDefault(); run(setCloseNote, async () => { await api("/api/account/delete", { confirm }); router.replace("/signin"); router.refresh(); }); }}>
        <h2 id="acct-close-h" className="editorial text-2xl text-tomato">{t("acct.close")}</h2>
        <p className="text-sm">{t(role === "customer" ? "acct.closeCustomer" : "acct.closeBusiness")}</p>
        {blockers.length > 0 ? (
          <ul className="list-disc pl-5 text-sm font-semibold text-burgundy" data-testid="account-blockers">{blockers.map((b) => <li key={b}>{t(`acct.block.${b}`)}</li>)}</ul>
        ) : (
          <>
            <label className="label">{t("acct.typeWord", { word: "DELETE" })}<input className="input uppercase" value={confirm} onChange={(e) => setConfirm(e.target.value.toUpperCase())} autoComplete="off" /></label>
            <button className="btn-outline !min-h-[44px] w-fit" disabled={busy || confirm !== "DELETE"}>{t("acct.closeButton")}</button>
          </>
        )}
        <Say note={closeNote} />
      </form>
    </>
  );
}
