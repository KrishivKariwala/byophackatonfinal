/**
 * How each restaurant's own painted shopfront (the picture the vendor pushes the door open on) is cut out and sized when it stands in the street.
 * The pictures are 1376 x 768 paintings with a sky and neighbours around the building: only the building itself is used, at the real size its door implies
 * (a door is about 2.2 m tall, so `ppm` is picture pixels per metre). All numbers are picture pixels.
 */
export interface ShopArt {
  crop: { x: number; y: number; w: number; h: number }; ppm: number;
  /** the colour of the side walls and roof (the colour of the painted wall) */ wall: string;
  depth: number;
  /** where the shop sign sits in the picture, for a banner that shows just the sign (CSS object-position) */ focus: string;
}
export const SHOP_ART: Record<string, ShopArt> = {
  "paris-panini": { crop: { x: 172, y: 46, w: 1032, h: 584 }, ppm: 148, wall: "#1b2750", depth: 7, focus: "50% 26%" },
  "smash-guys": { crop: { x: 78, y: 74, w: 1216, h: 548 }, ppm: 145, wall: "#c9a21f", depth: 8, focus: "50% 30%" },
  "pizza-bakery": { crop: { x: 20, y: 126, w: 1340, h: 542 }, ppm: 130, wall: "#3c3d40", depth: 8, focus: "50% 30%" },
};
export const DEFAULT_ART: ShopArt = { crop: { x: 0, y: 0, w: 1376, h: 768 }, ppm: 140, wall: "#6b5a4a", depth: 7, focus: "50% 30%" };
export const artOf = (themeId: string) => SHOP_ART[themeId] ?? DEFAULT_ART;
export const shopWidth = (themeId: string) => { const a = artOf(themeId); return a.crop.w / a.ppm; };
