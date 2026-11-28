"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { useT } from "@/components/I18n";

/** Share a deal with a friend as a link that opens the dish: the phone's own share sheet where there is one, else the link is copied (or shown to copy by hand). */
export function ShareButton({ path, title, text, className = "" }: { path: string; title: string; text: string; className?: string }) {
  const { t } = useT();
  const [msg, setMsg] = useState<"" | "copied" | "manual">("");
  const [url, setUrl] = useState("");
  const go = async () => {
    const u = new URL(path, window.location.origin).toString();
    setUrl(u);
    try { if (typeof navigator.share === "function") { await navigator.share({ title, text, url: u }); return; } } catch (e) { if ((e as Error).name === "AbortError") return; }
    try { await navigator.clipboard.writeText(u); setMsg("copied"); } catch { setMsg("manual"); }
  };
  return (
    <span className="inline-flex flex-col gap-1">
      <button type="button" onClick={go} className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-line bg-white px-4 text-sm font-bold text-ink ${className}`}><Share2 size={16} aria-hidden="true" />{t("cx.share.button")}</button>
      <span role="status" className="text-xs font-semibold text-veg">{msg === "copied" ? t("cx.share.copied") : ""}</span>
      {msg === "manual" && <input readOnly value={url} aria-label={t("cx.share.copyBy")} onFocus={(e) => e.currentTarget.select()} className="min-h-[44px] w-full rounded-xl border-2 border-line px-3 text-xs" />}
    </span>
  );
}
