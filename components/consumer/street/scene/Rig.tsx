"use client";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { StreetShop } from "@/lib/consumer/street";
import { AHEAD, FRONT, PLOTS, START, camAt, endZ, shopSide, shopZ } from "../geometry";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** `look` is where the person has turned their head (yaw to the left is positive, pitch up is positive, in radians); `hold` is true while a finger or key is turning it, and `t` is when it last changed */
export interface StreetApi { progress: { current: number }; look: { current: { x: number; y: number; hold: boolean; t: number } } }
export const LOOK_YAW = 1.35, LOOK_PITCH = 0.62;
const ENTER_SECONDS = 2.6;

/** the walker: scroll moves the camera down the street (a gentle sway as you go), turning toward the shop in view; drag (or the look pad, or the arrow keys) turns the head up, down, left and right; entering a shop walks up to its door, pushes it open and goes in, and the restaurant's kitchen opens straight away (there is no second door) */
export function Rig({ shops, api, doorOpen, entering, reduce, onNearest, onEnterProgress, onEntered, onReady }: { shops: StreetShop[]; api: StreetApi; doorOpen: React.MutableRefObject<number[]>; entering: number | null; reduce: boolean; onNearest: (i: number | null) => void; onEnterProgress: (t: number) => void; onEntered: () => void; onReady: () => void }) {
  const { camera, gl } = useThree();
  const s = useRef({ z: START, x: 0, yaw: 0, ly: 0, lp: 0, near: -2 as number | null, frames: 0, ready: false, t: 0, from: new THREE.Vector3(), q0: new THREE.Quaternion(), done: false, last: START });
  const tmp = useRef(new THREE.PerspectiveCamera()); // (a camera looks down its -z, a plain object down its +z: the helper has to be a camera)
  const end = endZ(PLOTS);
  useEffect(() => { const st = s.current; st.t = 0; st.done = false; st.from.copy(camera.position); st.q0.copy(camera.quaternion); }, [entering, camera]);
  useEffect(() => () => { delete (window as unknown as { __street?: unknown }).__street; }, []);
  useFrame((_, dt) => {
    const st = s.current, k = 1 - Math.exp(-dt * 6), cam = camera as THREE.PerspectiveCamera;
    // a tall phone screen sees less to the sides: a wider view and a stronger turn toward the shop
    const portrait = cam.aspect < 0.9, wantFov = portrait ? 80 : 62;
    if (Math.abs(cam.fov - wantFov) > 0.1) { cam.fov += (wantFov - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix(); }
    if (entering != null && shops[entering]) {
      // walk up to the restaurant's door, push it open (the owner's own door leaves swing inward) and walk through it; the kitchen opens as the doorway light fills the screen
      st.t += dt / (reduce ? 0.05 : ENTER_SECONDS); const t = Math.min(1, st.t), side = shopSide(entering), z0 = shopZ(entering);
      const A = new THREE.Vector3(side * (FRONT - 2.2), 1.55, z0), B = new THREE.Vector3(side * (FRONT + 4.2), 1.5, z0), door = new THREE.Vector3(side * FRONT, 1.35, z0);
      const p1 = smooth(t / 0.42), p2 = smooth((t - 0.5) / 0.5);
      const pos = t < 0.5 ? st.from.clone().lerp(A, p1) : A.clone().lerp(B, p2);
      camera.position.copy(pos); tmp.current.position.copy(pos); tmp.current.lookAt(door.x + side * 3, 1.35, door.z); // looks at the door, then through it
      camera.quaternion.slerp(tmp.current.quaternion, Math.min(1, dt * 7));
      doorOpen.current[entering] = smooth((t - 0.3) / 0.28);
      onEnterProgress(smooth((t - 0.38) / 0.42)); // (the kitchen dissolves in while the door is still opening and the camera is in the doorway)
      if (t >= 1 && !st.done) { st.done = true; onEntered(); }
      return;
    }
    const want = lerp(START, end, Math.min(1, Math.max(0, api.progress.current)));
    st.z += (want - st.z) * k;
    let near: number | null = null, bz = AHEAD * 1.1;
    shops.forEach((_, i) => { const d = Math.abs(camAt(i) - st.z); if (d < bz) { bz = d; near = i; } });
    const side = near == null ? 0 : shopSide(near), pull = near == null ? 0 : 1 - bz / (AHEAD * 1.1);
    st.yaw += (side * (portrait ? -0.8 : -0.62) * pull - st.yaw) * k;  // (a left shop is to the camera's left: turn left, which is a positive yaw)
    st.x += (side * (portrait ? 1.6 : 1.1) * pull - st.x) * k;
    // looking around: the turn of the head, which settles back to the road ahead when it has been left alone for a few seconds
    const lk = api.look.current;
    if (!lk.hold && performance.now() - lk.t > 3200) { const dk = Math.exp(-dt * 1.3); lk.x *= dk; lk.y *= dk; }
    st.ly += (lk.x - st.ly) * Math.min(1, dt * 9); st.lp += (lk.y - st.lp) * Math.min(1, dt * 9);
    const moving = Math.min(1, Math.abs(want - st.z) * 3), tm = performance.now() / 1000;
    camera.position.set(st.x + Math.sin(tm * 1.7) * 0.025 * moving, 1.62 + Math.sin(tm * 3.4) * 0.018 * moving, st.z);
    camera.rotation.set(-0.025 + st.lp, st.yaw + st.ly, 0, "YXZ");
    if (near !== st.near) { st.near = near; onNearest(near); }
    if (!st.ready && ++st.frames > 6) { st.ready = true; (window as unknown as { __street?: unknown }).__street = () => ({ ready: true, calls: gl.info.render.calls, triangles: gl.info.render.triangles, textures: gl.info.memory.textures, look: { yaw: st.ly, pitch: st.lp } }); onReady(); }
  });
  return null;
}
