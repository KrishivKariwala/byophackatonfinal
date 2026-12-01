"use client";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useT } from "./I18n";

/** A password box with a button to show what was typed. `hint` is read out with the box. */
export function PasswordInput({ label, value, onChange, autoComplete, hint, autoFocus }: { label: string; value: string; onChange: (v: string) => void; autoComplete: "current-password" | "new-password"; hint?: string; autoFocus?: boolean }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label className="label !mb-0" htmlFor={id}>{label}</label>
      <span className="relative block">
        <input id={id} className="input !pr-12" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} autoFocus={autoFocus} maxLength={128} required aria-describedby={hint ? `${id}-hint` : undefined} />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={t("auth.showPassword")} className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink">
          {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </span>
      {hint && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
