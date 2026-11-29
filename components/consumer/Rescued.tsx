"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, HeartHandshake } from "lucide-react";
import { useT } from "@/components/I18n";
import { ShareButton } from "./ShareButton";

const COLOURS = ["#cb0001", "#f4a259", "#1a8f3c", "#ffd27a", "#7a0000", "#fff0b0"];
const save = (name: string, blob: Blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/**
 * After a pickup: "You saved N meals". A warm moment (a pop and a little confetti, once per order and never when motion is reduced), what it came to, a way to share it
 * and to keep it as a picture, and a link to the rescue passport. It stays on the order afterwards, quietly.
 */
export function Rescued({ id, qty, restaurant, kg, total, streakWeeks }: { id: string; qty: number; restaurant: string; kg: number; total: number; streakWeeks: number }) {
  const { t, fmt } = useT();
  const [fresh, setFresh] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    try { const k = `sap-celebrated-${id}`; if (!localStorage.getItem(k)) { localStorage.setItem(k, "1"); setFresh(true); } } catch { /* private mode: it just plays each time */ setFresh(true); }
  }, [id]);
  const title = t(qty === 1 ? "cx.rs.title1" : "cx.rs.title", { n: qty });
  const picture = async () => {
    try {
      const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
      const g = c.getContext("2d"); if (!g) throw new Error("no canvas");
      const bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#7a0000"); bg.addColorStop(1, "#cb0001"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
      g.fillStyle = "#fdeccd"; g.textAlign = "center";
      g.font = "700 40px system-ui, sans-serif"; g.fillText(t("cx.rs.cardHead").toUpperCase(), 540, 190, 960);
      g.font = "800 360px system-ui, sans-serif"; g.fillText(String(qty), 540, 600);
      g.font = "800 84px system-ui, sans-serif"; g.fillText(t(qty === 1 ? "cx.rs.cardMeal1" : "cx.rs.cardMeals"), 540, 720, 960);
      g.font = "600 46px system-ui, sans-serif"; g.fillText(restaurant, 540, 840, 960);
      g.font = "500 38px system-ui, sans-serif"; g.fillText(t("cx.rs.kgLine", { kg: fmt.number(kg) }), 540, 920, 960);
      g.font = "700 40px system-ui, sans-serif"; g.fillText(t("cx.rs.cardFoot"), 540, 1230, 960);
      await new Promise<void>((done, fail) => c.toBlob((b) => { if (b) { save(`rescued-${id}.png`, b); done(); } else fail(new Error("no image")); }, "image/png"));
      setMsg(t("cx.rs.pictureSaved"));
    } catch { setMsg(t("cx.rs.pictureFailed")); }
  };
  return (
    <section aria-labelledby={`rs-${id}`} className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-burgundy to-tomato p-6 text-center text-cream ${fresh ? "rescued-pop" : ""}`}>
      {fresh && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48">{Array.from({ length: 16 }, (_, i) => <i key={i} className="rescued-bit" style={{ ["--x" as string]: `${6 + ((i * 53) % 88)}%`, ["--dx" as string]: `${((i % 5) - 2) * 18}px`, ["--rot" as string]: `${(i * 97) % 360}deg`, ["--d" as string]: `${(i % 6) * 0.12}s`, ["--c" as string]: COLOURS[i % COLOURS.length] }} />)}</div>}
      <p role="status" className="sr-only">{t(qty === 1 ? "cx.rs.aria1" : "cx.rs.aria", { n: qty })}</p>
      <HeartHandshake size={30} aria-hidden="true" className="mx-auto text-peach" />
      <h2 id={`rs-${id}`} className="display mt-1 text-4xl leading-none">{title}</h2>
      <p className="mt-2 text-sm text-peach">{t("cx.rs.sub", { restaurant, kg: fmt.number(kg) })}</p>
      <p className="mt-1 text-xs text-peach">{t(total === 1 ? "cx.rs.total1" : "cx.rs.total", { total })}{streakWeeks >= 2 ? ` · ${t("cx.rs.streak", { n: streakWeeks })}` : ""}</p>
      <div className="mt-4 flex flex-wrap items-start justify-center gap-2">
        <ShareButton path="/" title={t("cx.rs.cardHead")} text={t(qty === 1 ? "cx.rs.shareText1" : "cx.rs.shareText", { n: qty, restaurant })} className="!border-peach/60 !bg-transparent !text-cream" />
        <button type="button" onClick={picture} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-peach/60 px-4 text-sm font-bold text-cream"><Download size={16} aria-hidden="true" />{t("cx.rs.picture")}</button>
        <Link href="/c/passport" className="inline-flex min-h-[44px] items-center rounded-full bg-cream px-4 text-sm font-extrabold text-burgundy">{t("cx.rs.passport")}</Link>
      </div>
      <p role="status" className="mt-1 min-h-[1rem] text-xs font-semibold text-peach">{msg}</p>
    </section>
  );
}
