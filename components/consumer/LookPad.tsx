"use client";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useT } from "@/components/I18n";

/**
 * The look pad: four arrows and a centre, for turning the head in a 3D scene (up, down, left, right) without dragging, which a finger cannot do in both directions
 * while the same finger also scrolls. Holding an arrow turns the view for as long as it is held (the scene runs the turning, this only reports what is held), a key press
 * nudges it, and the centre looks straight ahead again. `x` is to the left (positive) or right, `y` up (positive) or down.
 */
export function LookPad({ onHold, onRelease, onNudge, onCentre, className = "", hidden = false, testId }: {
  onHold: (x: number, y: number) => void; onRelease: () => void; onNudge: (x: number, y: number) => void; onCentre: () => void;
  className?: string; hidden?: boolean; testId?: string;
}) {
  const { t } = useT();
  const arrow = (x: number, y: number, label: string, Icon: typeof ArrowUp) => (
    <button type="button" aria-label={label}
      onPointerDown={(e) => { e.stopPropagation(); onHold(x, y); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }} onPointerUp={onRelease} onPointerCancel={onRelease}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNudge(x, y); } }}
      className="grid h-11 w-11 touch-none place-items-center rounded-xl bg-white/85 text-ink active:bg-white"><Icon size={18} aria-hidden="true" /></button>
  );
  return (
    <div role="group" aria-label={t("cx.st.look")} data-testid={testId} inert={hidden} className={`grid grid-cols-3 gap-1 rounded-2xl bg-black/35 p-1 backdrop-blur-sm transition-opacity duration-300 ${hidden ? "pointer-events-none opacity-0" : "pointer-events-auto"} ${className}`}>
      <span />{arrow(0, 1, t("cx.st.lookUp"), ArrowUp)}<span />
      {arrow(1, 0, t("cx.st.lookLeft"), ArrowLeft)}
      <button type="button" aria-label={t("cx.st.lookCentre")} onClick={onCentre} className="grid h-11 w-11 place-items-center rounded-xl bg-white/50 text-ink active:bg-white"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-ink" /></button>
      {arrow(-1, 0, t("cx.st.lookRight"), ArrowRight)}
      <span />{arrow(0, -1, t("cx.st.lookDown"), ArrowDown)}<span />
    </div>
  );
}
