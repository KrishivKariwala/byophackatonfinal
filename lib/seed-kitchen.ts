import { NEIGHBOURHOODS } from "./geo";
import type { DB, Outlet, Vendor } from "./types";
import { demoId } from "./demo-id";

/**
 * TEST VERSION ONLY (see kitchenEnabled): a demo restaurant owner who runs three restaurants, each with outlets: Paris Panini (which already has its look and
 * 3D kitchen), Smash Guys and The Pizza Bakery (each also with its own look and 3D kitchen). One vendor account owns them all; an outlet's name is "<restaurant> · <area>", which is how the
 * outlet page groups them. The people and businesses here are fictional demo data like everything else in the seed.
 */
export const KITCHEN_OWNER_NAME = 'Abhijit "AB" Gupta (Demo vendor)';

// (the ids o_pita_* are internal and kept from when this restaurant was first added under another name, so stores that already hold them are renamed rather than duplicated)
const OUTLETS: { id: string; restaurant: string; area: string; hood: keyof typeof NEIGHBOURHOODS; address: string; dLat: number; dLng: number; /** the exact spot, where one is known (found on OpenStreetMap for the real address): the place then carries geo "pin" */ at?: [number, number]; /** a spot an earlier version set that turned out wrong */ oldPin?: [number, number] }[] = [
  // Addresses as public listings give them (checked 1 Dec 2026). Most give 2984 for Paris Panini; 948 is Smash Guys, so the pin once set there is withdrawn (`oldPin`).
  { id: "o_paris_1", restaurant: "Paris Panini", area: "Indiranagar", hood: "Indiranagar", address: "2984, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038", dLat: 0.001, dLng: 0.002, oldPin: [12.97024, 77.63909] },
  { id: "o_paris_2", restaurant: "Paris Panini", area: "Sanjay Nagar", hood: "Indiranagar", address: "269, 4th Cross, 80 Feet Road, 2nd Block, RMV 2nd Stage, Bengaluru", dLat: 0.062, dLng: -0.067 },
  // Smash Guys' two outlets are the first and last on its real menu: 12th Main, Indiranagar and Sector 1, HSR Layout (o_smash_1 used to be in Koramangala; ensureKitchen moves it)
  { id: "o_smash_1", restaurant: "Smash Guys", area: "Indiranagar", hood: "Indiranagar", address: "948, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038", dLat: -0.002, dLng: 0.004, at: [12.97031, 77.63905] },
  { id: "o_smash_2", restaurant: "Smash Guys", area: "HSR Layout", hood: "HSR Layout", address: "2345, 17th Cross Road, 1st Sector, HSR Layout, Bengaluru 560102", dLat: -0.001, dLng: 0.002 },
  // The Pizza Bakery: Jayanagar and Koramangala (@ Coco Grove, the shopfront in its photo); o_pita_2 used to be in Whitefield, ensureKitchen moves it
  { id: "o_pita_1", restaurant: "The Pizza Bakery", area: "Jayanagar", hood: "Jayanagar", address: "4th Block, Jayanagar, Bengaluru (demo)", dLat: 0.001, dLng: -0.001 },
  { id: "o_pita_2", restaurant: "The Pizza Bakery", area: "Koramangala", hood: "Koramangala", address: "35, 4th B Cross Road, 5th Block, Koramangala, Bengaluru 560095", dLat: 0.002, dLng: -0.002 },
];

/** Creates whatever of the demo owner, vendor account, outlets and membership is missing, and renames the owner. Safe to run again and again (a store written by an earlier version gets topped up). */
export function ensureKitchen(db: DB, T: number) {
  const iso = (ms: number) => new Date(ms).toISOString();
  const day = (n: number) => n * 86400_000;
  const ownerId = demoId("u_paris"), vendorId = demoId("v_paris");
  const owner = db.profiles.find((p) => p.id === ownerId);
  if (owner) owner.name = KITCHEN_OWNER_NAME;
  else db.profiles.push({ id: ownerId, name: KITCHEN_OWNER_NAME, role: "vendor", phone: "+91 90000 04001", createdAt: iso(T - day(9)), demo: true });
  let v = db.vendors.find((x) => x.id === vendorId);
  if (!v) {
    const nv: Vendor = {
      id: vendorId, ownerId, businessName: "Paris Panini (Demo)", contactName: "AB", phone: "+91 90000 04001", email: "demo-paris@example.invalid",
      fssaiNumber: "DEMO-FSSAI-20001", operatingHours: "10:00-23:00", payoutUpi: "demoparis@upi", documents: ["demo-fssai-certificate.pdf"], status: "Approved", createdAt: iso(T - day(9)),
    };
    db.vendors.push(nv); v = nv;
  }
  for (const o of OUTLETS) {
    const have = db.outlets.find((x) => x.id === demoId(o.id));
    const c = NEIGHBOURHOODS[o.hood];
    if (have) { // already there: keep it (and anything listed under it), but make sure it carries the current name and place
      have.name = `${o.restaurant} · ${o.area}`;
      if (o.oldPin && have.lat === o.oldPin[0] && have.lng === o.oldPin[1]) delete have.geo;
      if (!have.geo) { // (a spot somebody confirmed on a map is theirs to change, so it is never overwritten)
        have.address = o.address; have.neighbourhood = o.hood; have.lat = o.at ? o.at[0] : +(c.lat + o.dLat).toFixed(5); have.lng = o.at ? o.at[1] : +(c.lng + o.dLng).toFixed(5);
        if (o.at) have.geo = "pin";
      }
      continue;
    }
    const outlet: Outlet = { id: demoId(o.id), vendorId: v.id, name: `${o.restaurant} · ${o.area}`, address: o.address, neighbourhood: o.hood, lat: o.at ? o.at[0] : +(c.lat + o.dLat).toFixed(5), lng: o.at ? o.at[1] : +(c.lng + o.dLng).toFixed(5), ...(o.at ? { geo: "pin" as const } : {}), payAtPickup: true, hours: "10:00-23:00" };
    db.outlets.push(outlet);
  }
  if (!db.memberships.some((m) => m.userId === ownerId && m.vendorId === v.id && m.role === "owner")) db.memberships.push({ id: demoId("m_v_paris_owner"), userId: ownerId, vendorId: v.id, role: "owner", createdAt: iso(T - day(9)) });
}
