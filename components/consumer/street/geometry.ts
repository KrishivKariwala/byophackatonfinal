/**
 * Where things stand along the 3D street. (Kept apart from the scene so the page can use it without loading Three.js.)
 * Shops alternate left and right and are staggered by half a spacing, so each side has one shop every SPACING metres; the camera walks down the middle and
 * stops AHEAD of the shop in view, so the shopfront is seen at a slant, as when walking up a real street.
 */
export const SPACING = 5.4;
export const AHEAD = 2.6;
export const START = 4.5;
export const shopZ = (i: number) => -i * (SPACING / 2);
/** the camera's place along the street when shop i is the one in view */
export const camAt = (i: number) => shopZ(i) + AHEAD;
export const endZ = (n: number) => camAt(Math.max(0, n - 1));
/** the 0..1 scroll position that puts shop i in view */
export const progressFor = (i: number, n: number) => (START - camAt(i)) / Math.max(0.1, START - endZ(n));
