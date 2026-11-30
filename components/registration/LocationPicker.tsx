"use client";
import { useId, useState } from "react";
import { Crosshair, MapPin, Search } from "lucide-react";
import { useT } from "@/components/I18n";
import { osmEmbedUrl } from "@/lib/geo";

export interface PickedPlace { lat: number; lng: number; geo: "pin" | "gps"; /** the address text it was found for */ forAddress: string; label?: string }
interface Hit { label: string; lat: number; lng: number }

/**
 * "Where is it on the map?": finds the typed address, lets the owner pick the right place (or use the phone's location when standing at the shop), and shows the
 * spot on a map to check it. Until a spot is confirmed the place only has its area's centre, so maps links use the typed address instead of a guessed point.
 */
export function LocationPicker({ address, area, value, disabled, onChange }: { address: string; area: string; value: PickedPlace | null; disabled?: boolean; onChange: (v: PickedPlace | null) => void }) {
  const { t } = useT();
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const typed = address.trim();
  const group = useId();
  const stale = !!value && value.forAddress !== typed;

  const find = async () => {
    if (typed.length < 5) { setErr(t("loc.needAddress")); return; }
    setBusy(true); setErr(null); setHits(null);
    try {
      const q = /bengaluru|bangalore/i.test(typed) ? typed : [typed, typed.toLowerCase().includes(area.toLowerCase()) ? "" : area, "Bengaluru"].filter(Boolean).join(", ");
      const j = await (await fetch(`/api/geocode?q=${encodeURIComponent(q)}`)).json();
      if (!j.ok) throw new Error(j.error);
      const r = (j.data.results ?? []) as Hit[];
      setHits(r); if (r.length === 0) setErr(t("loc.none"));
    } catch (e) { setErr((e as Error).message || t("loc.none")); } finally { setBusy(false); }
  };
  const gps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) { setErr(t("loc.gpsFail")); return; }
    setBusy(true); setErr(null);
    navigator.geolocation.getCurrentPosition(
      (p) => { setBusy(false); setHits(null); onChange({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), geo: "gps", forAddress: typed }); },
      () => { setBusy(false); setErr(t("loc.gpsFail")); },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
  const choose = (h: Hit) => { onChange({ lat: h.lat, lng: h.lng, geo: "pin", forAddress: typed, label: h.label }); setHits(null); };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:col-span-2" data-testid="location-picker">
      <div><p className="label !mb-0 flex items-center gap-1.5"><MapPin size={16} aria-hidden="true" />{t("loc.title")}</p><p className="text-xs text-muted">{t("loc.help")}</p></div>
      {!disabled && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-outline !min-h-[44px]" onClick={find} disabled={busy} data-testid="loc-find"><Search size={16} aria-hidden="true" />{busy ? t("loc.finding") : t("loc.find")}</button>
          <button type="button" className="btn-quiet !min-h-[44px]" onClick={gps} disabled={busy} data-testid="loc-gps"><Crosshair size={16} aria-hidden="true" />{t("loc.gps")}</button>
        </div>
      )}
      {err && <p role="alert" className="text-sm font-semibold text-tomato">{err}</p>}
      {hits && hits.length > 0 && (
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-sm font-semibold">{t("loc.pickOne")}</legend>
          {hits.map((h, i) => (
            <label key={`${h.lat},${h.lng},${i}`} className="flex min-h-[44px] cursor-pointer items-start gap-2 rounded-lg border border-line p-2 text-sm hover:bg-cream">
              <input type="radio" name={group} className="mt-1 h-4 w-4 accent-tomato" onChange={() => choose(h)} data-testid="loc-hit" />
              <span>{h.label}</span>
            </label>
          ))}
        </fieldset>
      )}
      {value && !stale ? (
        <div className="flex flex-col gap-2" data-testid="loc-confirmed">
          <p role="status" className="text-sm font-semibold text-veg">{value.geo === "gps" ? t("loc.pinnedGps", { lat: value.lat.toFixed(5), lng: value.lng.toFixed(5) }) : t("loc.pinned", { label: value.label ?? `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}` })}</p>
          <iframe title={t("loc.mapAlt")} src={osmEmbedUrl(value.lat, value.lng)} className="h-56 w-full rounded-lg border border-line" loading="lazy" />
          <p className="text-xs text-muted">{t("loc.check")}</p>
        </div>
      ) : (
        <p className="text-xs font-semibold text-burgundy" data-testid="loc-unconfirmed">{stale ? t("loc.changed") : t("loc.unconfirmed")}</p>
      )}
    </div>
  );
}
