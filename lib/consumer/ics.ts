/** A calendar reminder for a pickup, as an .ics file (opens in any calendar app, and its alert shows on the lock screen). Pure, so it can be tested. */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
/** lines are folded at 75 bytes as the format asks */
const bytes = (s: string) => new TextEncoder().encode(s).length;
const fold = (line: string) => { const out: string[] = []; let rest = line; while (bytes(rest) > 75) { let cut = 75; while (bytes(rest.slice(0, cut)) > 75) cut--; const hi = rest.charCodeAt(cut - 1); if (hi >= 0xd800 && hi <= 0xdbff) cut--; /* not between the two halves of an emoji */ out.push(rest.slice(0, cut)); rest = " " + rest.slice(cut); } out.push(rest); return out.join("\r\n"); };

/** each alert goes off this many minutes before the start of the event, or before its end */
export interface PickupAlert { from: "start" | "end"; minutes: number }
export interface PickupReminder { uid: string; summary: string; description: string; location: string; startMs: number; endMs: number; alerts: PickupAlert[] }
export function pickupIcs(r: PickupReminder, nowMs = Date.now()): string {
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SAVE A PLATE//Pickup reminder//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${r.uid}@saveaplate`, `DTSTAMP:${stamp(nowMs)}`, `DTSTART:${stamp(r.startMs)}`, `DTEND:${stamp(r.endMs)}`,
    `SUMMARY:${esc(r.summary)}`, `DESCRIPTION:${esc(r.description)}`, `LOCATION:${esc(r.location)}`,
    ...r.alerts.flatMap((a) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(r.summary)}`, `TRIGGER${a.from === "end" ? ";RELATED=END" : ""}:-PT${Math.max(1, Math.round(a.minutes))}M`, "END:VALARM"]),
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
