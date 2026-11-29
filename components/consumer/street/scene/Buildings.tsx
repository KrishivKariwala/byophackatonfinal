"use client";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { FRONT, ROAD_HALF } from "../geometry";
import type { SceneLook } from "../look";
import { FLOOR_H, GROUND_H, planLots, type Lot } from "./layout";
import { grimeTexture, metricBox, railTexture, rng, soonTexture } from "./utils";
import { usePbr } from "./pbr";

const faceRot = (side: -1 | 1) => (side < 0 ? Math.PI / 2 : -Math.PI / 2);
interface Item { m: THREE.Matrix4; c?: THREE.Color }
const DOOR_COLOURS = ["#3b2a1d", "#244a38", "#5a1f26", "#26364f", "#4a4338"];
const dummy = new THREE.Object3D();
const NORMAL_SCALE = new THREE.Vector2(1.1, 1.1);
interface LotGeo { kind: number; wo: number; pw: number; recess: number; whole?: THREE.BufferGeometry; upper?: THREE.BufferGeometry; rear?: THREE.BufferGeometry; pillar?: THREE.BufferGeometry; ground?: THREE.BufferGeometry }

/** many copies of one shape in one draw call */
function Many({ geometry, material, items, shadow = true }: { geometry: THREE.BufferGeometry; material: THREE.Material; items: Item[]; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    items.forEach((it, k) => { m.setMatrixAt(k, it.m); if (it.c) m.setColorAt(k, it.c); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  }, [items]);
  if (!items.length) return null;
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={shadow} receiveShadow />;
}
function mat4(x: number, y: number, z: number, ry: number, sx = 1, sy = 1, sz = 1) { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); return dummy.matrix.clone(); }

/** every ordinary building along the street (flats and offices, with a door and windows at street level: no shops, the restaurants are the only ones), photographed plaster and brick, windows with frames, sills and balconies, ledges and rooftop tanks; the plots without a restaurant yet are empty buildings with shutters down and a hoarding */
export function Buildings({ shops, look, soon }: { shops: { themeId: string }[]; look: SceneLook; soon: string }) {
  const lots = useMemo(() => planLots(shops), [shops]);
  const pl = usePbr("beige_wall_001", 1, 1), paint = usePbr("painted_plaster_wall", 1, 1), grey = usePbr("grey_plaster_02", 1, 1), brick = usePbr("brick_wall_003", 1, 1);
  const [shutterC, shutterN] = useTexture(["/kitchen/textures/corrugated-c.webp", "/kitchen/textures/corrugated-n.webp"]);
  const lit = look.lamps, litNow = 0.18 + lit * 1.3;
  const geos = useMemo(() => ({
    frame: new THREE.BoxGeometry(1.2, 1.6, 0.18), glass: new THREE.PlaneGeometry(0.98, 1.38), sill: new THREE.BoxGeometry(1.45, 0.09, 0.34), slab: new THREE.BoxGeometry(1.95, 0.14, 1.0),
    rail: new THREE.PlaneGeometry(1.95, 0.95), door: new THREE.BoxGeometry(1.1, 2.3, 0.14), ac: new THREE.BoxGeometry(0.8, 0.55, 0.42), ledge: new THREE.BoxGeometry(1, 0.2, 0.3), tank: new THREE.CylinderGeometry(0.72, 0.72, 1.3, 20),
  }), []);
  const mats = useMemo(() => {
    const rail = railTexture();
    return {
      frame: new THREE.MeshStandardMaterial({ color: "#2a2623", roughness: 0.7 }),
      glassDark: new THREE.MeshStandardMaterial({ color: "#4a5e70", roughness: 0.2, metalness: 0.35, envMapIntensity: 1.4, emissive: new THREE.Color("#16222c"), emissiveIntensity: 0.7 }), // (window glass in daylight: dark blue-grey with the sky in it, never a flat black box)
      glassLit: new THREE.MeshStandardMaterial({ color: "#3a2f22", emissive: new THREE.Color("#ffbe6b"), emissiveIntensity: litNow, roughness: 0.3 }),
      sill: new THREE.MeshStandardMaterial({ color: "#cfc7b8", roughness: 0.9 }), slab: new THREE.MeshStandardMaterial({ color: "#9d968a", roughness: 0.95 }),
      rail: new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.6, metalness: 0.4, alphaMap: rail, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }),
      door: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }), ac: new THREE.MeshStandardMaterial({ color: "#d8d8d4", roughness: 0.6 }), ledge: new THREE.MeshStandardMaterial({ color: "#d4ccbc", roughness: 0.95 }), tank: new THREE.MeshStandardMaterial({ color: "#1d2326", roughness: 0.55 }),
    };
  }, [litNow]);
  const soonTex = useMemo(() => soonTexture(soon), [soon]);
  useEffect(() => () => soonTex.dispose(), [soonTex]);
  const grime = useMemo(() => grimeTexture(5), []);
  const sh = useMemo(() => { const t = shutterC.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const n = shutterN.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(3, 2); n.needsUpdate = true; return { map: t, normalMap: n }; }, [shutterC, shutterN]);

  // all the repeated pieces, gathered over every building
  const parts = useMemo(() => {
    const frames: Item[] = [], dark: Item[] = [], lit2: Item[] = [], sills: Item[] = [], slabs: Item[] = [], rails: Item[] = [], acs: Item[] = [], ledges: Item[] = [], tanks: Item[] = [], doors: Item[] = [];
    for (const lot of lots) {
      const r = rng(lot.seed), end = lot.kind === "end", xf = lot.side * (FRONT + lot.setback);
      const ry = end ? 0 : faceRot(lot.side);
      const bays = Math.max(1, Math.floor((lot.w - 1) / 2.5)), span = lot.w / bays;
      const y0 = lot.kind === "behind" ? 5.6 : GROUND_H + 0.45, floors = lot.kind === "behind" ? 3 : lot.floors - 1;
      const at = (along: number, y: number, out: number) => end ? new THREE.Vector3(along, y, lot.z + lot.d / 2 + out) : new THREE.Vector3(xf - lot.side * out, y, lot.z + along);
      // street level of an ordinary building: a front door and windows (a flat or an office, not a shop)
      if (lot.kind === "filler") {
        const doorBay = Math.floor(r() * bays);
        for (let b = 0; b < bays; b++) {
          const along = -lot.w / 2 + span * (b + 0.5);
          if (b === doorBay) { const dp = at(along, 1.15, 0.07); doors.push({ m: mat4(dp.x, dp.y, dp.z, ry), c: new THREE.Color(DOOR_COLOURS[Math.floor(r() * DOOR_COLOURS.length)]) }); continue; }
          const p = at(along, 2.05, 0.04), gp = at(along, 2.05, 0.11), sp = at(along, 2.05 - 0.86, 0.13);
          frames.push({ m: mat4(p.x, p.y, p.z, ry) }); (r() < 0.2 ? lit2 : dark).push({ m: mat4(gp.x, gp.y, gp.z, ry) }); sills.push({ m: mat4(sp.x, sp.y, sp.z, ry) });
        }
      }
      for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
        const along = (end ? -lot.w / 2 : -lot.w / 2) + span * (b + 0.5) + (end ? 0 : 0), y = y0 + f * FLOOR_H + 1.45;
        const p = at(along, y, 0.04), gp = at(along, y, 0.11);
        frames.push({ m: mat4(p.x, p.y, p.z, ry) });
        (r() < 0.38 ? lit2 : dark).push({ m: mat4(gp.x, gp.y, gp.z, ry) });
        const sp = at(along, y - 0.86, 0.13); sills.push({ m: mat4(sp.x, sp.y, sp.z, ry) });
        if (!end && f >= 1 && r() < 0.36) { const bp = at(along, y - 0.92, 0.52), rp = at(along, y - 0.4, 1.0); slabs.push({ m: mat4(bp.x, bp.y, bp.z, ry) }); rails.push({ m: mat4(rp.x, rp.y, rp.z, ry) }); }
      }
      // a ledge at each floor line and a cornice on the very top of the wall (never above it)
      const lines = lot.kind === "behind" ? [1, 2] : Array.from({ length: Math.max(0, lot.floors - 1) }, (_, f) => f), base = lot.kind === "behind" ? 4.6 : GROUND_H;
      for (const f of lines) { const lp = at(0, base + f * FLOOR_H - (f === 0 ? 0.05 : 0.12), 0.1); ledges.push({ m: mat4(lp.x, lp.y, lp.z, ry, lot.w + 0.02, 1, 1), c: new THREE.Color(lot.tint).multiplyScalar(0.94) }); }
      { const lp = at(0, lot.h - 0.1, 0.1); ledges.push({ m: mat4(lp.x, lp.y, lp.z, ry, lot.w + 0.02, 1, 1.6), c: new THREE.Color(lot.tint).multiplyScalar(0.94) }); }
      if (!end && lot.kind === "filler" && r() < 0.55) { tanks.push({ m: mat4(xf + lot.side * 2.6, lot.h + 0.65, lot.z + (r() - 0.5) * (lot.w - 2), 0) }); }
    }
    return { frames, dark, lit2, sills, slabs, rails, acs, ledges, tanks, doors };
  }, [lots]);

  // each building's pieces, made once (a new geometry on every render would never be freed)
  const lotGeos = useMemo<LotGeo[]>(() => lots.map((lot) => {
    const end = lot.kind === "end", tile = lot.mat === "brick" ? 2.2 : 3.4, kind = lot.kind === "vacant" ? 0 : lot.kind === "filler" ? 3 : -1; // 0: shutters down, 3: a front door and windows, -1: solid
    if (end) return { kind: -1, wo: 3, pw: 0, recess: 0, whole: metricBox(lot.w, lot.h, lot.d, tile) };
    const wo = Math.max(3, lot.w - 1.5), pw = (lot.w - wo) / 2, recess = kind === 0 ? 0.4 : 0.7, uh = lot.h - GROUND_H;
    return { kind, wo, pw, recess, upper: metricBox(lot.d, uh, lot.w, tile), rear: kind === 0 ? metricBox(lot.d - recess, GROUND_H, lot.w, tile) : undefined, pillar: kind === 0 ? metricBox(recess + 0.001, GROUND_H, pw, tile) : undefined, ground: kind !== 0 ? metricBox(lot.d, GROUND_H, lot.w, tile) : undefined };
  }), [lots]);
  useEffect(() => () => { for (const g of lotGeos) for (const v of Object.values(g)) if (v instanceof THREE.BufferGeometry) v.dispose(); }, [lotGeos]);
  const matFor = (m: Lot["mat"]) => (m === "paint" ? paint : m === "grey" ? grey : m === "brick" ? brick : pl);
  return (
    <group>
      {lots.map((lot, k) => {
        const end = lot.kind === "end", xf = lot.side * (FRONT + lot.setback), p = matFor(lot.mat);
        const ry = faceRot(lot.side), side = lot.side;
        const G = lotGeos[k];
        const { kind, wo, pw, recess } = G;
        const wall = <meshStandardMaterial {...p} color={lot.tint} roughness={1} envMapIntensity={0.8} normalScale={NORMAL_SCALE} />;
        if (end || !G.upper) return <mesh key={k} geometry={G.whole} position={[0, lot.h / 2, lot.z]} castShadow receiveShadow>{wall}</mesh>;
        const uh = lot.h - GROUND_H, gx = (inset: number, depth: number) => xf + side * (inset + depth / 2);
        return (
          <group key={k}>
            {/* the upper floors, then the ground floor as two pillars and a back wall, so a shop front is a real recess */}
            <mesh geometry={G.upper} position={[xf + side * (lot.d / 2), GROUND_H + uh / 2, lot.z]} castShadow receiveShadow>{wall}</mesh>
            {kind === 0 && G.rear && G.pillar ? (<>
              <mesh geometry={G.rear} position={[gx(recess, lot.d - recess), GROUND_H / 2, lot.z]} castShadow receiveShadow>{wall}</mesh>
              {[-1, 1].map((e) => <mesh key={e} geometry={G.pillar} position={[gx(0, recess), GROUND_H / 2, lot.z + e * (wo / 2 + pw / 2)]} castShadow receiveShadow>{wall}</mesh>)}
            </>) : G.ground && <mesh geometry={G.ground} position={[xf + side * (lot.d / 2), GROUND_H / 2, lot.z]} castShadow receiveShadow>{wall}</mesh>}
            <mesh position={[xf - side * 0.015, lot.h / 2, lot.z]} rotation={[0, ry, 0]}><planeGeometry args={[lot.w, lot.h]} /><meshBasicMaterial map={grime} transparent opacity={0.5} blending={THREE.MultiplyBlending} premultipliedAlpha depthWrite={false} toneMapped={false} /></mesh>
            {kind === 0 && (
              <group position={[xf, 0, lot.z]} rotation={[0, ry, 0]}>
                {/* the hoarding over an empty plot, and the shutters down */}
                <mesh position={[0, 3.35, 0.05]}><planeGeometry args={[Math.min(wo, 4.6), 0.72]} /><meshStandardMaterial map={soonTex} roughness={0.55} emissive="#ffffff" emissiveMap={soonTex} emissiveIntensity={0.04 + lit * 0.3} /></mesh>
                <mesh position={[0, 1.5, -recess + 0.04]}><planeGeometry args={[wo, 3.0]} /><meshStandardMaterial {...sh} color="#8d9094" roughness={0.55} metalness={0.5} /></mesh>
              </group>
            )}
          </group>
        );
      })}
      <Many geometry={geos.frame} material={mats.frame} items={parts.frames} />
      <Many geometry={geos.glass} material={mats.glassDark} items={parts.dark} shadow={false} />
      <Many geometry={geos.glass} material={mats.glassLit} items={parts.lit2} shadow={false} />
      <Many geometry={geos.sill} material={mats.sill} items={parts.sills} />
      <Many geometry={geos.slab} material={mats.slab} items={parts.slabs} />
      <Many geometry={geos.rail} material={mats.rail} items={parts.rails} shadow={false} />
      <Many geometry={geos.ledge} material={mats.ledge} items={parts.ledges} />
      <Many geometry={geos.tank} material={mats.tank} items={parts.tanks} />
      <Many geometry={geos.door} material={mats.door} items={parts.doors} />
      <mesh position={[0, 0.001, 0]} visible={false}><planeGeometry args={[ROAD_HALF, 1]} /></mesh>
    </group>
  );
}
