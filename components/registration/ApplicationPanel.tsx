"use client";
import Link from "next/link";
import { Check, Clock, MessageCircleQuestion } from "lucide-react";
import { useT } from "@/components/I18n";
import { RequestChat, type ChatMessage } from "@/components/restaurant-requests/RequestChat";
import type { ApplicationKind, ApplicationMessage } from "@/lib/types";

/** The state of a registration as the applicant sees it: where it stands in four steps, what to do next, and the chat with the admin. */
export function ApplicationPanel({ kind, id, status, needsInfo, reason, messages, people, viewerId, dashboard }: { kind: ApplicationKind; id: string; status: "Pending" | "Approved" | "Rejected"; needsInfo: boolean; reason?: string; messages: ApplicationMessage[]; people: Record<string, string>; viewerId: string; dashboard: string }) {
  const { t } = useT();
  const state = status === "Approved" ? "Approved" : status === "Rejected" ? "Rejected" : needsInfo ? "NeedsInfo" : "Waiting";
  const steps = [
    { label: t("reg.step.account"), done: true, Icon: Check },
    { label: t("reg.step.sent"), done: true, Icon: Check },
    { label: state === "NeedsInfo" ? t("reg.step.moreInfo") : state === "Rejected" ? t("reg.step.rejected") : t("reg.step.review"), done: state === "Approved" || state === "Rejected", active: state === "Waiting" || state === "NeedsInfo", Icon: state === "NeedsInfo" ? MessageCircleQuestion : Clock },
    { label: t("reg.step.verified"), done: state === "Approved", Icon: Check },
  ];
  const chat: ChatMessage[] = messages.map((m) => ({ id: m.id, authorId: m.authorId, authorRole: m.authorRole, kind: m.type, text: m.text, attachments: m.attachments, at: m.at }));
  return (
    <div className="flex flex-col gap-4">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={t("reg.progress")}>
        {steps.map((s, i) => (
          <li key={i} aria-current={s.active ? "step" : undefined} className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center text-xs font-bold ${s.done ? "border-veg bg-[#E6F2E9] text-veg" : s.active ? "border-tomato bg-cream text-burgundy" : "border-line bg-white text-muted"}`}>
            <s.Icon size={18} aria-hidden="true" />{s.label}
          </li>
        ))}
      </ol>
      <p role="status" className="rounded-xl bg-cream p-4 text-sm font-semibold text-burgundy">{t(`reg.explain.${state}`, { reason: reason ?? "" })}</p>
      {state === "Approved" && <Link href={dashboard} className="btn-primary w-fit !px-6">{t("reg.goDashboard")}</Link>}
      <RequestChat endpoint={`/api/applications/${kind}/${id}/messages`} messages={chat} people={people} viewerId={viewerId} canPost={state !== "Rejected"} eventPrefix="reg.event" rolePrefix="reg.role" closedNote={t("reg.chatClosed")} />
    </div>
  );
}
