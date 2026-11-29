import { FRONT, endZ, shopSide, shopZ, streetLength } from "../geometry";
import { rng } from "./utils";
import { shopWidth } from "./art";

/** one building along the street: ordinary buildings fill every gap between the shops, and a taller block stands behind each shop */
export interface Lot {
  kind: "filler" | "behind" | "end"; side: -1 | 1;
  /** centre along the street (z) */ z: number; w: number; h: number; d: number;
  /** how far back from the building line the front face stands */ setback: number;
  tint: string; floors: number; seed: number; shopIndex?: number;
  /** the plaster, brick or paint it is made of */ mat: "plaster" | "paint" | "grey" | "brick";
}
const TINTS = ["#ecdcbd", "#dcc4a4", "#cddac6", "#dcbcac", "#bccbdb", "#eee4d1", "#d9aca4", "#cabda4", "#e6cf9c", "#b9c9c4"];
export const FLOOR_H = 3.2, GROUND_H = 3.8;

export function planLots(shops: { themeId: string }[]): Lot[] {
  const n = shops.length, r = rng(1000 + n), lots: Lot[] = [];
  const zTop = 16, zBottom = endZ(n) - streetLength(n) + 60;
  for (const side of [-1, 1] as const) {
    const spans: [number, number][] = [];
    shops.forEach((s, i) => { if (shopSide(i) === side) { const w = shopWidth(s.themeId); spans.push([shopZ(i) + w / 2 + 0.7, shopZ(i) - w / 2 - 0.7]); } });
    spans.sort((a, b) => b[0] - a[0]);
    const free: [number, number][] = []; let cursor = zTop;
    for (const [a, b] of spans) { if (cursor - a > 3) free.push([cursor, a]); cursor = b; }
    free.push([cursor, zBottom]);
    for (const [a, b] of free) {
      const L = a - b, k = Math.max(1, Math.round(L / 6.6)), w = L / k;
      for (let j = 0; j < k; j++) {
        const floors = 3 + Math.floor(r() * 3), matR = r();
        lots.push({ kind: "filler", side, z: a - w * (j + 0.5), w: w - 0.04, h: GROUND_H + (floors - 1) * FLOOR_H + 0.5, d: 10, setback: 0, tint: TINTS[Math.floor(r() * TINTS.length)], floors, seed: Math.floor(r() * 1e6), mat: matR < 0.45 ? "paint" : matR < 0.75 ? "plaster" : matR < 0.92 ? "grey" : "brick" });
      }
    }
  }
  // a taller block behind each shop, set back from the shop's roof
  shops.forEach((s, i) => lots.push({ kind: "behind", side: shopSide(i), z: shopZ(i), w: shopWidth(s.themeId) + 2.4, h: 13.5, d: 9, setback: 4.2, tint: "#c9b79b", floors: 3, seed: 77 + i, shopIndex: i, mat: "plaster" }));
  // the street is closed at the far end by a cross building, so it never just stops
  lots.push({ kind: "end", side: 1, z: zBottom - 5, w: FRONT * 2 + 24, h: 17, d: 8, setback: 0, tint: "#cdbfa6", floors: 4, seed: 4242, mat: "plaster" });
  return lots;
}
