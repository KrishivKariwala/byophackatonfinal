// Demo neighbourhood reference points (area centres used only to place clearly fictional demo outlets).
export const NEIGHBOURHOODS = {
  Koramangala: { lat: 12.9352, lng: 77.6245 },
  Indiranagar: { lat: 12.9719, lng: 77.6412 },
  "HSR Layout": { lat: 12.9116, lng: 77.6389 },
  Jayanagar: { lat: 12.9308, lng: 77.5838 },
  Whitefield: { lat: 12.9698, lng: 77.75 },
} as const;
export type Neighbourhood = keyof typeof NEIGHBOURHOODS;

export const isArea = (s: unknown): s is Neighbourhood => typeof s === "string" && Object.prototype.hasOwnProperty.call(NEIGHBOURHOODS, s);
/** the areas this app knows that a typed address names ("5 Lake Road, Jayanagar" names Jayanagar; "Vijayanagar" does not) */
export function areasIn(address: string): Neighbourhood[] {
  return (Object.keys(NEIGHBOURHOODS) as Neighbourhood[]).filter((h) => new RegExp(`\\b${h.replace(/ /g, "\\s*")}\\b`, "i").test(address || ""));
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** where in the world a place's coordinates came from: "pin" = the owner picked the exact spot on a map, "gps" = they stood there. Anything else is only the area's centre. */
export type GeoSource = "pin" | "gps";
export interface Place { lat: number; lng: number; /** shown name of the place */ name?: string; /** street address as typed */ address?: string; geo?: string }

/** India's bounding box: a coordinate outside it cannot be a place this app serves */
export const inIndia = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && lat > 6 && lat < 37.5 && lng > 68 && lng < 98;
/** are the coordinates only the middle of an area (what a place gets when nobody picked its spot)? */
export function isAreaCentre(p: { lat: number; lng: number }): boolean {
  return Object.values(NEIGHBOURHOODS).some((c) => Math.abs(c.lat - p.lat) < 0.0015 && Math.abs(c.lng - p.lng) < 0.0015);
}
/** has somebody confirmed this exact spot? (an unconfirmed spot is only a guess near the area, so no map link may rely on it) */
export const isPinned = (p: Pick<Place, "geo" | "lat" | "lng">) => (p.geo === "pin" || p.geo === "gps") && inIndia(p.lat, p.lng);

const clean = (s?: string) => (s ?? "").replace(/\((demo)\)/gi, "").replace(/\s+/g, " ").replace(/\s*,\s*,/g, ",").trim().replace(/^,|,$/g, "");
/** "Paris Panini, 948, 12th Main Road, Indiranagar, Bengaluru": what Google Maps recognises as a place */
export function placeText(p: Pick<Place, "name" | "address">): string {
  const name = clean(p.name).split(" · ")[0], addr = clean(p.address);
  const text = name && addr && !addr.toLowerCase().includes(name.toLowerCase()) ? `${name}, ${addr}` : addr || name;
  return /bengaluru|bangalore/i.test(text) || !text ? text : `${text}, Bengaluru`;
}
/**
 * What Google Maps is told to go to. A spot somebody confirmed (pin or GPS) goes by its coordinates, exactly. Otherwise the coordinates are only a guess
 * (the middle of the area), so Maps gets the name and address in words and finds the real place itself; coordinates are the very last resort.
 */
export function destinationOf(p: Place): string {
  const text = placeText(p);
  return isPinned(p) || !text ? `${p.lat},${p.lng}` : text;
}

/** can a maps link find this place? Not when the address is an invented demo one ("Demo address 3, …") and nobody has put a pin on the spot: Maps would land somewhere random. */
export const canNavigate = (p: Pick<Place, "geo" | "lat" | "lng" | "address">) => isPinned(p) || !/\bdemo address\b/i.test(p.address ?? "");

/** Valid Google Maps directions URL (no API key needed). With no `origin` Maps starts from where the person is. */
export function directionsUrl(dest: Place, origin?: { lat: number; lng: number }) {
  const u = new URL("https://www.google.com/maps/dir/");
  u.searchParams.set("api", "1");
  u.searchParams.set("destination", destinationOf(dest));
  if (origin && inIndia(origin.lat, origin.lng)) u.searchParams.set("origin", `${origin.lat},${origin.lng}`);
  u.searchParams.set("travelmode", "walking");
  return u.toString();
}

/** Google Maps showing the place itself (the admin's "is this the right place?" link) */
export function mapsSearchUrl(p: Place) {
  const u = new URL("https://www.google.com/maps/search/");
  u.searchParams.set("api", "1");
  u.searchParams.set("query", destinationOf(p));
  return u.toString();
}

/** an OpenStreetMap picture of a spot with a marker, for the "is the pin on the right door?" check (no key needed) */
export function osmEmbedUrl(lat: number, lng: number) {
  const d = 0.003;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
}
