/**
 * Where things stand along the 3D street (kept apart from the scene so the page can use it without loading Three.js).
 * The road runs away from you along -z. Shops alternate left and right, one every GAP metres, so there is always one shop to look at and a stretch of ordinary street
 * between; the camera walks down the middle of the road and stops AHEAD of the shop in view, so its front is seen at a slant, as when walking up a real street.
 */
/** the street has five plots (zigzag, left then right); restaurants stand on the first plots and the rest are empty */
export const PLOTS = 5;
export const ROAD_HALF = 3.4;           // half the width of the tarmac
export const WALK = 2.5;                // the pavement between the kerb and the shopfronts
export const FRONT = ROAD_HALF + WALK;  // the line the fronts of the buildings stand on
export const GAP = 15;                  // along the street between one shop and the next
export const FIRST = 9;                 // the first shop's distance from the start
export const AHEAD = 8;                 // how far before a shop the camera stops
export const START = 6;
export const shopZ = (i: number) => -(FIRST + i * GAP);
export const shopSide = (i: number): -1 | 1 => (i % 2 === 0 ? -1 : 1); // the first shop is on the left
/** the camera's place along the street when shop i is the one in view */
export const camAt = (i: number) => shopZ(i) + AHEAD;
export const endZ = (n: number) => camAt(Math.max(0, n - 1)) - 3;
/** the 0..1 scroll position that puts shop i in view */
export const progressFor = (i: number, n: number) => (START - camAt(i)) / Math.max(0.1, START - endZ(n));
/** how long the street is drawn (a long way past the last shop, so it does not just stop) */
export const streetLength = (n: number) => Math.abs(endZ(n)) + 70;
