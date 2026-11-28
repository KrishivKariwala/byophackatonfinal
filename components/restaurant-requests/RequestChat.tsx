"use client";
/* eslint-disable @next/next/no-img-element -- shared files are private uploads served by our own route */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, Send, X } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";
import { REQUEST_LIMITS as L } from "@/lib/restaurant-request-options";
/** one entry of a chat: what happened (kind other than "message") or what was said */
export interface ChatMessage { id: string; authorId: string; authorRole: string; kind: string; text: string; attachments: string[]; at: string }

const isImage = (u: string) => /\.(jpe?g|png|webp)$/i.test(u);

/**
 * The conversation on a request: what happened (submitted, details asked for, approved ...) and what was said, oldest first. The vendor and the admin both use this.
 * It checks for new messages every 15 seconds while the tab is open (with a database, Realtime would push them instead).
 * Used for restaurant requests and for vendor / NGO applications: `endpoint` is where a message is posted, `eventPrefix` and `rolePrefix` pick the wording.
 */
export function RequestChat({ endpoint, messages, people, viewerId, canPost, closedNote, eventPrefix = "rr.event", rolePrefix = "rr.role" }: { endpoint: string; messages: ChatMessage[]; people: Record<string, string>; viewerId: string; canPost: boolean; closedNote?: string; eventPrefix?: string; rolePrefix?: string }) {
  const { t, fmt } = useT();
  const router = useRouter();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const end = useRef<HTMLLIElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 15000);
    return () => clearInterval(id);
  }, [router]);
  useEffect(() => { if (first.current) { first.current = false; return; } end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [messages.length]);

  const attach = async (list: FileList | null) => {
    if (!list?.length) return;
    setErr(null);
    try {
      const urls: string[] = [];
      for (const f of Array.from(list).slice(0, L.attachmentsMax - files.length)) {
        const fd = new FormData(); fd.set("file", f);
        const res = await fetch("/api/uploads", { method: "POST", body: fd });
        const j = await res.json().catch(() => ({ ok: false, error: t("onb.uploadFailed") }));
        if (!j.ok) throw new Error(j.error);
        urls.push(j.data.url);
      }
      setFiles((x) => [...x, ...urls]);
    } catch (e) { setErr((e as Error).message); }
  };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || (!text.trim() && files.length === 0)) return;
    setBusy(true); setErr(null);
    try { await api(endpoint, { text, attachments: files }); setText(""); setFiles([]); router.refresh(); }
    catch (er) { setErr((er as Error).message); } finally { setBusy(false); }
  };

  return (
    <section className="card flex flex-col" aria-labelledby="rc-h">
      <div className="border-b border-line p-4"><h2 id="rc-h" className="editorial text-2xl">{t("rr.chat.title")}</h2><p className="text-xs text-muted">{t("rr.chat.help")}</p></div>
      <ol className="flex max-h-[28rem] min-h-[8rem] flex-col gap-3 overflow-y-auto p-4" aria-live="polite" aria-label={t("rr.chat.title")}>
        {messages.map((m) => {
          if (m.kind !== "message") {
            return (
              <li key={m.id} className="flex flex-col items-center gap-1 text-center">
                <span className={`chip ${m.kind === "approved" ? "bg-[#E6F2E9] text-veg" : m.kind === "rejected" || m.kind === "withdrawn" ? "bg-sand text-tomato" : m.kind === "info_request" ? "bg-peach text-burgundy" : "bg-cream text-burgundy"}`}>{t(`${eventPrefix}.${m.kind}`, { name: people[m.authorId] ?? "" })} · {fmt.dateTime(m.at)}</span>
                {m.text && <p className="max-w-md whitespace-pre-wrap rounded-xl bg-cream p-3 text-left text-sm text-burgundy">{m.text}</p>}
              </li>
            );
          }
          const mine = m.authorId === viewerId;
          return (
            <li key={m.id} className={`flex flex-col gap-1 ${mine ? "items-end" : "items-start"}`}>
              <p className="text-[11px] font-semibold text-muted">{mine ? t("rr.chat.you") : `${people[m.authorId] ?? ""} · ${t(`${rolePrefix}.${m.authorRole}`)}`} · {fmt.dateTime(m.at)}</p>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-tomato text-white" : "bg-sand text-ink"}`}>
                {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                {m.attachments.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {m.attachments.map((a, i) => (
                      <li key={a}><a href={a} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-white/40 bg-white text-ink" aria-label={t("rr.chat.file", { n: i + 1 })}>
                        {isImage(a) ? <img src={a} alt="" loading="lazy" className="h-20 w-28 object-cover" /> : <span className="flex min-h-[44px] items-center gap-2 px-3 text-xs font-bold"><Paperclip size={14} aria-hidden="true" />{t("rr.chat.file", { n: i + 1 })}</span>}
                      </a></li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
        <li ref={end} aria-hidden="true" />
      </ol>
      {canPost ? (
        <form onSubmit={send} className="flex flex-col gap-2 border-t border-line p-4">
          <label className="label">{t("rr.chat.write")}
            <textarea className="input min-h-[88px]" value={text} onChange={(e) => setText(e.target.value)} maxLength={L.messageMax} />
          </label>
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {files.map((f, i) => (<li key={f} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs font-semibold">{t("rr.chat.file", { n: i + 1 })}
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full hover:bg-sand" aria-label={t("rr.chat.removeFile", { n: i + 1 })} onClick={() => setFiles((x) => x.filter((y) => y !== f))}><X size={14} aria-hidden="true" /></button></li>))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <label className="btn-quiet !min-h-[44px] cursor-pointer !py-2"><Paperclip size={16} aria-hidden="true" />{t("rr.chat.attach")}
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple className="sr-only" disabled={files.length >= L.attachmentsMax} onChange={(e) => { attach(e.target.files); e.target.value = ""; }} /></label>
            <button className="btn-primary !min-h-[44px] !py-2" disabled={busy || (!text.trim() && files.length === 0)}><Send size={16} aria-hidden="true" />{t("rr.chat.send")}</button>
          </div>
          {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
        </form>
      ) : <p className="border-t border-line p-4 text-sm text-muted">{closedNote ?? t("rr.chat.closed")}</p>}
    </section>
  );
}
