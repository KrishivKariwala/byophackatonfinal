"use client";
import { useT } from "@/components/I18n";
import { hoodLabel } from "@/components/i18n-helpers";
import { NEIGHBOURHOODS, areasIn, inIndia, isArea } from "@/lib/geo";
import { LocationPicker, type PickedPlace } from "./LocationPicker";

/** Where an outlet is: the typed address, its area (picked, or filled from an address that names exactly one), and the spot confirmed on a map. */
export interface OutletPlaceValue { address: string; area: string; areaPicked: boolean; place: PickedPlace | null }

export const emptyPlace: OutletPlaceValue = { address: "", area: "", areaPicked: false, place: null };

export function placeFrom(o: { address: string; neighbourhood: string; lat: number; lng: number; geo?: string }): OutletPlaceValue {
  const pinned = (o.geo === "pin" || o.geo === "gps") && inIndia(o.lat, o.lng);
  return { address: o.address, area: isArea(o.neighbourhood) ? o.neighbourhood : "", areaPicked: isArea(o.neighbourhood), place: pinned ? { lat: o.lat, lng: o.lng, geo: o.geo as "pin" | "gps", forAddress: o.address.trim() } : null };
}

/** What the server is sent, or null when no area is chosen. A confirmed spot (still matching the address) goes as it is; otherwise only the area's centre, with no claim that it is the shop. */
export function placePayload(v: OutletPlaceValue) {
  if (!isArea(v.area)) return null;
  const pin = v.place && v.place.forAddress === v.address.trim() ? v.place : null;
  const at = pin ?? NEIGHBOURHOODS[v.area];
  return { address: v.address.trim(), neighbourhood: v.area, lat: at.lat, lng: at.lng, ...(pin ? { geo: pin.geo } : {}) };
}

export function OutletPlaceFields({ value, onChange }: { value: OutletPlaceValue; onChange: (v: OutletPlaceValue) => void }) {
  const { t } = useT();
  const setAddress = (address: string) => { const named = areasIn(address); onChange({ ...value, address, area: value.areaPicked ? value.area : named.length === 1 ? named[0] : "" }); };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="label sm:col-span-2">{t("org.outletAddress")}<input className="input" value={value.address} onChange={(e) => setAddress(e.target.value)} required maxLength={200} /></label>
      <label className="label">{t("rr.f.area")}
        <select className="input" required value={value.area} onChange={(e) => onChange({ ...value, area: e.target.value, areaPicked: e.target.value !== "" })}>
          <option value="">{t("reg.choose")}</option>
          {Object.keys(NEIGHBOURHOODS).map((h) => <option key={h} value={h}>{hoodLabel(t, h)}</option>)}
        </select></label>
      <LocationPicker address={value.address} area={isArea(value.area) ? value.area : ""} value={value.place} onChange={(place) => onChange({ ...value, place })} />
    </div>
  );
}
