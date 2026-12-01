"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { PasswordInput } from "@/components/PasswordInput";

type Note = { ok: boolean; text: string } | null;
const Say = ({ note }: { note: Note }) => note && <p role={note.ok ? "status" : "alert"} className={`text-sm font-semibold ${note.ok ? "text-veg" : "text-tomato"}`}>{note.text}</p>;

export function AccountForms({ name, phone, email, role, blockers }: { name: string; phone: string; email?: string; role: string; blockers: string[] }) {
  const router = useRouter();
  const { t } = useT();
  const [newName, setName] = useState(name);
  const [newPhone, setPhone] = useState("");
  const [phonePass, setPhonePass] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [closePass, setClosePass] = useState("");
  const [busy, setBusy] = useState(false);
  const [nameNote, setNameNote] = useState<Note>(null);
  const [phoneNote, setPhoneNote] = useState<Note>(null);
  const [passNote, setPassNote] = useState<Note>(null);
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
          await api("/api/account/phone", { phone: newPhone, password: phonePass });
          setPhone(""); setPhonePass(""); setPhoneNote({ ok: true, text: t("acct.phoneChanged") }); router.refresh();
        });
      }}>
        <h2 id="acct-phone-h" className="editorial text-2xl">{t("acct.phoneTitle")}</h2>
        <p className="text-sm text-muted" data-testid="account-phone">{phone ? t("acct.phoneNow", { phone }) : t("acct.phoneNone")}</p>
        <label className="label !mb-0">{t("acct.phoneNew")}<input className="input" type="tel" inputMode="tel" autoComplete="tel" value={newPhone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxx xxxxx" /></label>
        <PasswordInput label={t("auth.passwordCurrent")} value={phonePass} onChange={setPhonePass} autoComplete="current-password" />
        <button className="btn-primary !min-h-[44px] w-fit" disabled={busy || newPhone.trim().length < 10 || !phonePass}>{t("acct.changePhone")}</button>
        <Say note={phoneNote} />
      </form>

      <form className="card flex flex-col gap-3 p-5" aria-labelledby="acct-pass-h" onSubmit={(e) => {
        e.preventDefault();
        run(setPassNote, async () => {
          await api("/api/account/password", { current, next });
          setCurrent(""); setNext(""); setPassNote({ ok: true, text: t("acct.passwordChanged") }); router.refresh();
        });
      }}>
        <h2 id="acct-pass-h" className="editorial text-2xl">{t("acct.passwordTitle")}</h2>
        <PasswordInput label={t("auth.passwordCurrent")} value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordInput label={t("auth.passwordNew")} value={next} onChange={setNext} autoComplete="new-password" hint={t("auth.passwordHint", { min: 8 })} />
        <button className="btn-primary !min-h-[44px] w-fit" disabled={busy || !current || next.length < 8}>{t("acct.changePassword")}</button>
        <Say note={passNote} />
      </form>

      <form className="card flex flex-col gap-3 border-tomato p-5" aria-labelledby="acct-close-h" onSubmit={(e) => { e.preventDefault(); run(setCloseNote, async () => { await api("/api/account/delete", { confirm, password: closePass }); router.replace("/signin"); router.refresh(); }); }}>
        <h2 id="acct-close-h" className="editorial text-2xl text-tomato">{t("acct.close")}</h2>
        <p className="text-sm">{t(role === "customer" ? "acct.closeCustomer" : "acct.closeBusiness")}</p>
        {blockers.length > 0 ? (
          <ul className="list-disc pl-5 text-sm font-semibold text-burgundy" data-testid="account-blockers">{blockers.map((b) => <li key={b}>{t(`acct.block.${b}`)}</li>)}</ul>
        ) : (
          <>
            <label className="label">{t("acct.typeWord", { word: "DELETE" })}<input className="input uppercase" value={confirm} onChange={(e) => setConfirm(e.target.value.toUpperCase())} autoComplete="off" /></label>
            <PasswordInput label={t("auth.passwordCurrent")} value={closePass} onChange={setClosePass} autoComplete="current-password" />
            <button className="btn-outline !min-h-[44px] w-fit" disabled={busy || confirm !== "DELETE" || !closePass}>{t("acct.closeButton")}</button>
          </>
        )}
        <Say note={closeNote} />
      </form>
    </>
  );
}
