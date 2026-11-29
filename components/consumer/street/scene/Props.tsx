"use client";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { FRONT, ROAD_HALF, shopSide, shopZ, streetLength } from "../geometry";
import type { SceneLook } from "../look";
import { glowTexture, rng } from "./utils";

const LAMP = "/street/models/street_lamp_01/street_lamp_01_1k.gltf", CHAIR = "/street/models/plastic_monobloc_chair_01/plastic_monobloc_chair_01_1k.gltf";
const KERB_H = 0.16;

/** street lamps down both sides (a photographed lamp model), their bulbs lit with the light of the moment, each with a halo and a pool of light on the road */
export function Lamps({ n, look }: { n: number; look: SceneLook }) {
  const g = useGLTF(LAMP);
  const len = streetLength(n), glow = useMemo(() => glowTexture(), []);
  const spots = useMemo(() => { const out: { x: number; z: number; s: -1 | 1 }[] = []; let k = 0; for (let z = 3; z > -len + 20; z -= 13, k++) out.push({ x: (k % 2 ? 1 : -1) * (ROAD_HALF + 0.35), z: z - (k % 2 ? 6.5 : 0), s: k % 2 ? 1 : -1 }); return out; }, [len]);
  const copies = useMemo(() => spots.map(() => g.scene.clone(true)), [g, spots]);
  const bulb = useRef<THREE.Material[]>([]);
  useLayoutEffect(() => {
    bulb.current = [];
    g.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && /bulb/i.test(m.name)) { m.emissive = new THREE.Color("#ffd9a0"); m.toneMapped = false; bulb.current.push(m); } });
    for (const c of copies) c.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh) { mesh.castShadow = true; mesh.receiveShadow = true; } });
  }, [g, copies]);
  useFrame(() => { for (const m of bulb.current) (m as THREE.MeshStandardMaterial).emissiveIntensity = 0.1 + look.lamps * 6; });
  const SCALE = 1.35, H = 3.87 * SCALE;
  return (
    <group>
      {spots.map((p, i) => (
        <group key={i} position={[p.x, KERB_H, p.z]}>
          <primitive object={copies[i]} scale={SCALE} rotation={[0, p.s < 0 ? 0 : Math.PI, 0]} />
          <sprite position={[-p.s * 0.55, H - 0.2, 0]} scale={[2.6, 2.6, 1]}><spriteMaterial map={glow} color="#ffd9a0" transparent opacity={0.12 + look.lamps * 0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
          <mesh position={[-p.s * 1.6, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7, 7]} /><meshBasicMaterial map={glow} color="#ffcf8a" transparent opacity={look.lamps * 0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}
useGLTF.preload(LAMP);

/** plastic chairs on the pavement outside the restaurants and a few of the shops, as on any real street */
export function Chairs({ shops }: { shops: { themeId: string }[] }) {
  const g = useGLTF(CHAIR);
  const spots = useMemo(() => {
    const r = rng(99), out: { x: number; z: number; ry: number }[] = [];
    shops.forEach((_, i) => { const s = shopSide(i); for (const dz of [-3.6, 3.4, 4.3]) if (r() < 0.85) out.push({ x: s * (FRONT - 0.9 - r() * 0.5), z: shopZ(i) + dz + (r() - 0.5) * 0.4, ry: s * Math.PI / 2 + (r() - 0.5) * 1.6 }); });
    return out;
  }, [shops]);
  const copies = useMemo(() => spots.map(() => g.scene.clone(true)), [g, spots]);
  useLayoutEffect(() => { for (const c of copies) c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }, [copies]);
  return <group>{spots.map((p, i) => <primitive key={i} object={copies[i]} position={[p.x, KERB_H, p.z]} rotation={[0, p.ry, 0]} scale={1.05} />)}</group>;
}
useGLTF.preload(CHAIR);

const sag = (a: THREE.Vector3, b: THREE.Vector3, drop: number, k = 14) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= k; i++) { const t = i / k, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * drop; pts.push(p); } return new THREE.CatmullRomCurve3(pts); };

/** concrete electricity poles with their cross-arms, the cables that run along the street and across it, and strings of warm lights over the shops */
export function Wires({ n, look, shops }: { n: number; look: SceneLook; shops: { themeId: string }[] }) {
  const len = streetLength(n), glow = useMemo(() => glowTexture(), []);
  const poles = useMemo(() => { const out: { x: number; z: number }[] = []; for (let z = -2, k = 0; z > -len + 30; z -= 27, k++) out.push({ x: (k % 2 ? 1 : -1) * (FRONT - 0.5), z }); return out; }, [len]);
  const tubes = useMemo(() => {
    const out: THREE.TubeGeometry[] = [];
    for (let i = 0; i < poles.length - 1; i++) for (const dy of [0, 0.35, 0.7]) for (const dx of [-0.5, 0.5]) { const a = poles[i], b = poles[i + 1]; out.push(new THREE.TubeGeometry(sag(new THREE.Vector3(a.x + dx, 7.4 - dy, a.z), new THREE.Vector3(b.x + dx, 7.4 - dy, b.z), 0.55), 20, 0.014, 4)); }
    for (let i = 0; i < poles.length; i++) for (const dy of [0, 0.5]) out.push(new THREE.TubeGeometry(sag(new THREE.Vector3(-(FRONT - 0.5), 7.2 - dy, poles[i].z + 1.5), new THREE.Vector3(FRONT - 0.5, 7.0 - dy, poles[i].z - 1.2), 0.9), 24, 0.013, 4));
    return out;
  }, [poles]);
  const strings = useMemo(() => {
    const out: { curve: THREE.CatmullRomCurve3; bulbs: THREE.Vector3[]; geo: THREE.TubeGeometry }[] = [];
    shops.forEach((_, i) => { for (const dz of [-3.5, 0.5, 4.5]) { const z = shopZ(i) + dz, c = sag(new THREE.Vector3(-(FRONT - 0.2), 5.3, z), new THREE.Vector3(FRONT - 0.2, 5.5, z + 0.4), 0.8, 24); const bulbs: THREE.Vector3[] = []; for (let k = 1; k < 26; k++) bulbs.push(c.getPoint(k / 26)); out.push({ curve: c, bulbs, geo: new THREE.TubeGeometry(c, 24, 0.008, 3) }); } });
    return out;
  }, [shops]);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const total = strings.reduce((s, x) => s + x.bulbs.length, 0);
  useLayoutEffect(() => {
    const m = bulbs.current; if (!m) return; const d = new THREE.Object3D(), c = new THREE.Color(); let k = 0; const pal = ["#ffd27a", "#ffb25c", "#fff0b0"];
    for (const s of strings) for (const p of s.bulbs) { d.position.copy(p); d.updateMatrix(); m.setMatrixAt(k, d.matrix); m.setColorAt(k, c.set(pal[k % 3])); k++; }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false;
  }, [strings]);
  return (
    <group>
      {poles.map((p, i) => (
        <group key={i} position={[p.x, KERB_H, p.z]}>
          <mesh position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.1, 0.16, 7.2, 10]} /><meshStandardMaterial color="#8d8b86" roughness={0.95} /></mesh>
          <mesh position={[0, 7.1, 0]}><boxGeometry args={[0.2, 0.12, 1.5]} /><meshStandardMaterial color="#3a3835" roughness={0.8} /></mesh>
        </group>
      ))}
      {tubes.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#111214" roughness={0.6} /></mesh>)}
      {strings.map((s, i) => <mesh key={i} geometry={s.geo}><meshBasicMaterial color="#1b1814" /></mesh>)}
      {total > 0 && <instancedMesh ref={bulbs} args={[undefined, undefined, total]}><sphereGeometry args={[0.07, 10, 10]} /><meshBasicMaterial toneMapped={false} transparent opacity={0.3 + look.lamps * 0.7} /></instancedMesh>}
      <sprite visible={false}><spriteMaterial map={glow} /></sprite>
    </group>
  );
}
