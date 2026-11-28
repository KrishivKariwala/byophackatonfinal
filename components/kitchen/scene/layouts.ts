/**
 * Where the dishes stand and how the camera walks past them, for each kind of room. The scene (Rig, Lights, Dish) asks the layout instead of knowing the
 * room: "round" is the Paris Panini back kitchen (a curved counter, walked clockwise); "diner" is a straight hall with the open kitchen on one side and a
 * row of tables on the other. No three.js in here, so the page can import it for free.
 */
import { AISLE_R, COUNTER_TOP, DISH_R, DISH_TH, EYE, FOCUS_LEAD, FOCUS_R, lerp, pForDish as pForDishRound, pathTheta, polar, smoothstep } from "./constants";
import type { KitchenLayout } from "@/lib/kitchen-themes";

/** a camera pose: where it stands (x, y, z), which way it turns (yaw), and its pitch */
export interface Pose { x: number; y: number; z: number; yaw: number; pitch: number }
export interface Layout {
  id: KitchenLayout;
  count: number;
  /** scroll progress (0..1) at which the camera stands in front of dish i */
  pForDish(i: number): number;
  /** where dish i's tray stands (the point on the counter or table) and which way it faces */
  dish(i: number): { x: number; y: number; z: number; yaw: number };
  /** the point above dish i where its name tag floats */
  tag(i: number): [number, number, number];
  /** the pose while walking, at (smoothed) progress s */
  walk(s: number): Pose;
  /** the pose while looking at dish i */
  focus(i: number): Pose;
  /** the dish nearest to a camera at (x, z) */
  nearest(x: number, z: number): number;
  /** the spotlight position and target for dish i */
  spot(i: number): { pos: [number, number, number]; target: [number, number, number] };
  /** the distance range over which a name tag fades in: [gone, fully shown] */
  tagRange: [number, number];
  /** how far the camera may be from a scroll position and still count as "at" a dish */
  stopWindow: number;
  /** how the tray that shows the dish stands: its size, how far it is raised on its stand, and how far it leans back (radians) */
  tray: { scale: number; lift: number; tilt: number };
}

// ---------------------------------------------------------------- round (Paris Panini): the exact numbers the scene always used
export const roundLayout: Layout = {
  id: "round",
  count: DISH_TH.length,
  pForDish: pForDishRound,
  dish: (i) => { const [x, z] = polar(DISH_R, DISH_TH[i]); return { x, y: COUNTER_TOP, z, yaw: -DISH_TH[i] }; },
  tag: (i) => { const [x, z] = polar(DISH_R, DISH_TH[i]); return [x, COUNTER_TOP + 0.78, z]; },
  walk: (s) => {
    const th = pathTheta(s), r = lerp(4.75, AISLE_R, smoothstep(0, 0.17, s));
    const [x, z] = polar(r, th), bias = lerp(-0.5, 0.3, smoothstep(0.02, 0.23, s));
    return { x, y: EYE, z, yaw: -th - Math.PI / 2 + bias, pitch: -0.1 };
  },
  focus: (i) => {
    const dth = DISH_TH[i], [fx, fz] = polar(FOCUS_R, dth - FOCUS_LEAD * 0.6), [tx, tz] = polar(DISH_R, dth), fy = EYE - 0.05;
    return { x: fx, y: fy, z: fz, yaw: Math.atan2(-(tx - fx), -(tz - fz)), pitch: Math.atan2(1.48 - fy, Math.hypot(tx - fx, tz - fz)) };
  },
  nearest: (x, z) => {
    const ct = Math.atan2(x, -z); let best = 0, bd = 9;
    for (let i = 0; i < DISH_TH.length; i++) { const dd = Math.abs(DISH_TH[i] - ct); if (dd < bd) { bd = dd; best = i; } }
    return best;
  },
  spot: (i) => { const [x, z] = polar(DISH_R - 1.1, DISH_TH[i]), [tx, tz] = polar(DISH_R, DISH_TH[i]); return { pos: [x, 2.9, z], target: [tx, COUNTER_TOP + 0.35, tz] }; },
  tagRange: [6.3, 4.4],
  stopWindow: 0.04,
  tray: { scale: 1, lift: 0, tilt: 0.8 },
};

// ---------------------------------------------------------------- diner (Smash Guys): a straight hall, walked towards -z
/**
 * The hall runs along z. The open kitchen and its pass counter are on the left (-x), a red leather banquette runs along the right wall with a round table in
 * front of it for each dish. The camera walks down the aisle in between; tables are only 1.6 m apart so the walk stays smooth and the dishes follow quickly.
 */
export const DINER = {
  X_LEFT: -2.2, X_RIGHT: 2.45, Z_NEAR: 3.6, H: 3.3,
  AISLE_X: -0.25, TABLE_X: 1.2, TABLE_R: 0.55, TRAY_X: 1.12, TABLE_TOP: 0.76,
  Z_FIRST: 1.0, SPACING: 1.6, LEAD: 1.3, Z_START: 3.0,
} as const;
export const dinerZ = (i: number) => DINER.Z_FIRST - DINER.SPACING * i;

export function makeDinerLayout(count: number): Layout {
  const zEnd = dinerZ(count - 1) + DINER.LEAD - 1.1; // the walk runs a little past the last table, so the last dish is not at the very end of the scroll
  const pFor = (i: number) => (dinerZ(i) + DINER.LEAD - DINER.Z_START) / (zEnd - DINER.Z_START);
  return {
    id: "diner",
    count,
    pForDish: pFor,
    // each tray is turned a third of the way towards the visitor coming down the hall, so it faces them as they approach instead of standing edge-on
    dish: (i) => ({ x: DINER.TRAY_X, y: DINER.TABLE_TOP, z: dinerZ(i), yaw: -Math.PI / 2 + 0.62 }),
    tag: (i) => [DINER.TRAY_X, DINER.TABLE_TOP + 1.28, dinerZ(i)],
    walk: (s0) => {
      const s = Math.min(1, Math.max(0, s0)); // never beyond the ends of the track
      const z = lerp(DINER.Z_START, zEnd, s);
      // looking to the right (at the tables) while walking; straighter at the start so the whole hall is seen from the door
      const yaw = lerp(-0.12, -0.72, smoothstep(0, pFor(0), s)); // the turn towards the tables is complete by the first stop, so the first dish is in sight too
      return { x: DINER.AISLE_X, y: EYE, z, yaw, pitch: -0.07 };
    },
    focus: (i) => {
      const fx = DINER.AISLE_X - 0.2, fz = dinerZ(i) + DINER.LEAD, tx = DINER.TRAY_X, tz = dinerZ(i), fy = EYE - 0.1;
      return { x: fx, y: fy, z: fz, yaw: Math.atan2(-(tx - fx), -(tz - fz)), pitch: Math.atan2(DINER.TABLE_TOP + 0.7 - fy, Math.hypot(tx - fx, tz - fz)) };
    },
    nearest: (_x, z) => {
      let best = 0, bd = 99;
      for (let i = 0; i < count; i++) { const dd = Math.abs(dinerZ(i) + DINER.LEAD - z); if (dd < bd) { bd = dd; best = i; } }
      return best;
    },
    spot: (i) => ({ pos: [DINER.TRAY_X - 0.7, 2.75, dinerZ(i) + 0.35], target: [DINER.TRAY_X, DINER.TABLE_TOP + 0.35, dinerZ(i)] }),
    tagRange: [4.7, 3.1],
    stopWindow: 0.035,
    tray: { scale: 1.32, lift: 0.14, tilt: 1.0 },
  };
}

// ---------------------------------------------------------------- hall (The Pizza Bakery): a long dining hall walked in a weave, tables on alternate sides
/**
 * A hall 5.5 m wide along z. The dishes stand on tables that alternate between the right and the left of the aisle (the 1st on the right, the 2nd on the
 * left, and so on), so the camera weaves down the hall like a waiter: at each stop it stands on the far side of the aisle, a little back, and looks across at
 * the tray, which is turned to face it. Between stops it crosses the aisle on a smooth S, never stopping sideways.
 */
export const HALL = {
  X_LEFT: -2.75, X_RIGHT: 2.75, Z_NEAR: 3.6, H: 3.7,
  TABLE_X: 1.5, TRAY_X: 1.45, TABLE_TOP: 0.76, TABLE_W: 1.2, TABLE_D: 0.95,
  Z_FIRST: 1.0, SPACING: 1.55, LEAD: 1.4, Z_START: 3.0, SWAY: 0.3, FOCUS_BACK: 1.4, LOOK: 0.85,
} as const;
export const hallZ = (i: number) => HALL.Z_FIRST - HALL.SPACING * i;
/** where the wood-fired oven stands (its front, with the fire) and the iron rail that keeps visitors back from it, for a hall of n tables; the walk ends 1.4 m short of the rail, so the rail is in the picture */
export const hallOvenZ = (n: number) => hallZ(n - 1) - 2.5;
export const hallRailZ = (n: number) => hallOvenZ(n) + 2.0;
/** which side of the aisle table i is on: +1 = right (+x), -1 = left */
export const hallSide = (i: number) => (i % 2 === 0 ? 1 : -1);
/** where the camera stands, across the aisle from table i */
const hallStopX = (i: number) => -hallSide(i) * HALL.SWAY;

export function makeHallLayout(count: number): Layout {
  const lastStop = hallZ(count - 1) + HALL.LEAD, zEnd = Math.max(lastStop - 0.4, hallRailZ(count) + 1.4); // the walk ends a little past the last table, in front of the oven's rail: never inside the oven
  const pFor = (i: number) => (hallZ(i) + HALL.LEAD - HALL.Z_START) / (zEnd - HALL.Z_START);
  /** position along the walk in "stops": 0 at the first stop, 1 at the second, ... (negative before the first) */
  const stops = (z: number) => (HALL.Z_FIRST + HALL.LEAD - z) / HALL.SPACING;
  const tray = (i: number) => ({ x: hallSide(i) * HALL.TRAY_X, z: hallZ(i) });
  /** where the camera stands when it looks at dish i */
  const stand = (i: number) => ({ x: hallStopX(i), z: hallZ(i) + HALL.FOCUS_BACK });
  return {
    id: "hall",
    count,
    pForDish: pFor,
    // each tray faces the spot the visitor stands in to look at it
    dish: (i) => { const t = tray(i), s = stand(i); return { x: t.x, y: HALL.TABLE_TOP, z: t.z, yaw: Math.atan2(s.x - t.x, s.z - t.z) }; },
    tag: (i) => [tray(i).x, HALL.TABLE_TOP + 1.28, hallZ(i)],
    walk: (s0) => {
      const s = Math.min(1, Math.max(0, s0)); // never beyond the ends of the track
      const z = lerp(HALL.Z_START, zEnd, s), f = stops(z), n = count - 1;
      // by the time the camera reaches a stop it already faces the dish (LOOK of the way to the exact view), so the dish is ahead and in sight before the final turn
      const yawAt = (i: number) => HALL.LOOK * Math.atan2(-(tray(i).x - stand(i).x), -(tray(i).z - stand(i).z));
      if (f <= 0) { const t = smoothstep(stops(HALL.Z_START), 0, f); return { x: lerp(0, hallStopX(0), t), y: EYE, z, yaw: lerp(-0.04, yawAt(0), t), pitch: -0.07 }; }
      const i = Math.min(Math.floor(f), n);
      if (i >= n) { const u = smoothstep(0, 1, Math.min(1, (lastStop - z) / Math.max(0.01, lastStop - zEnd))); return { x: lerp(hallStopX(n), 0, u), y: EYE, z, yaw: lerp(yawAt(n), 0, u), pitch: lerp(-0.07, -0.02, u) }; } // after the last dish: settle in front of the oven
      const e = smoothstep(0, 1, f - i);
      return { x: lerp(hallStopX(i), hallStopX(i + 1), e), y: EYE, z, yaw: lerp(yawAt(i), yawAt(i + 1), e), pitch: -0.07 };
    },
    focus: (i) => {
      const s = stand(i), t = tray(i), fy = EYE - 0.1;
      return { x: s.x, y: fy, z: s.z, yaw: Math.atan2(-(t.x - s.x), -(t.z - s.z)), pitch: Math.atan2(HALL.TABLE_TOP + 0.7 - fy, Math.hypot(t.x - s.x, t.z - s.z)) };
    },
    nearest: (_x, z) => {
      let best = 0, bd = 99;
      for (let i = 0; i < count; i++) { const dd = Math.abs(hallZ(i) + HALL.LEAD - z); if (dd < bd) { bd = dd; best = i; } }
      return best;
    },
    spot: (i) => { const t = tray(i); return { pos: [hallSide(i) * 0.55, 2.85, hallZ(i) + 0.4], target: [t.x, HALL.TABLE_TOP + 0.35, t.z] }; },
    tagRange: [4.7, 3.1],
    stopWindow: 0.035,
    tray: { scale: 1.32, lift: 0.14, tilt: 1.0 },
  };
}

const cache = new Map<string, Layout>();
/** the layout of a theme's room (built once per theme) */
export function layoutFor(theme: { id: string; layout: KitchenLayout; dishes: unknown[] }): Layout {
  const key = `${theme.id}:${theme.layout}:${theme.dishes.length}`;
  let l = cache.get(key);
  if (!l) { l = theme.layout === "diner" ? makeDinerLayout(theme.dishes.length) : theme.layout === "hall" ? makeHallLayout(theme.dishes.length) : roundLayout; cache.set(key, l); }
  return l;
}
