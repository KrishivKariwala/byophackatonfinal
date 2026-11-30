import "server-only";
import { inIndia } from "./geo";

/**
 * Turns a typed address into places on the map, so a restaurant or an NGO can confirm WHERE it is instead of getting its area's centre.
 *   GOOGLE_GEOCODING_KEY   Google's Geocoding API (best coverage; a server key, never shown to visitors)
 *   GEOCODE_URL            any Nominatim-compatible search endpoint (your own server, or a test double)
 *   (nothing)              OpenStreetMap's free Nominatim (fair-use limits: one request a second, so the route rate-limits each person)
 */
export interface GeoHit { label: string; lat: number; lng: number }

export async function geocode(q: string): Promise<GeoHit[]> {
  const text = q.replace(/\s+/g, " ").trim().slice(0, 200);
  if (text.length < 4) return [];
  const key = process.env.GOOGLE_GEOCODING_KEY;
  let hits: GeoHit[] = [];
  try {
    if (key) {
      const u = new URL("https://maps.googleapis.com/maps/api/geocode/json");
      u.searchParams.set("address", text); u.searchParams.set("components", "country:IN"); u.searchParams.set("region", "in"); u.searchParams.set("key", key);
      const j = (await (await fetch(u, { signal: AbortSignal.timeout(6000), cache: "no-store" })).json()) as { results?: { formatted_address: string; geometry: { location: { lat: number; lng: number } } }[] };
      hits = (j.results ?? []).map((r) => ({ label: r.formatted_address, lat: r.geometry.location.lat, lng: r.geometry.location.lng }));
    } else {
      const u = new URL(process.env.GEOCODE_URL || "https://nominatim.openstreetmap.org/search");
      u.searchParams.set("q", text); u.searchParams.set("format", "jsonv2"); u.searchParams.set("limit", "5"); u.searchParams.set("countrycodes", "in");
      u.searchParams.set("viewbox", "77.3,13.25,77.9,12.7"); // leans towards Bengaluru without excluding the rest of India
      const r = await fetch(u, { signal: AbortSignal.timeout(6000), cache: "no-store", headers: { "User-Agent": "SaveAPlate/1.0 (address check)", "Accept-Language": "en" } });
      const j = (await r.json()) as { display_name: string; lat: string; lon: string }[];
      hits = (Array.isArray(j) ? j : []).map((x) => ({ label: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }));
    }
  } catch { return []; }
  return hits.filter((h) => inIndia(h.lat, h.lng)).slice(0, 5).map((h) => ({ label: h.label.slice(0, 200), lat: +h.lat.toFixed(6), lng: +h.lng.toFixed(6) }));
}
