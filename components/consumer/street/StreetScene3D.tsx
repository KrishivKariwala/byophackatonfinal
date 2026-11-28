"use client";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { StreetShop } from "@/lib/consumer/street";
import type { StreetLook } from "./look";
import { SPACING, START, shopZ, endZ, camAt } from "./geometry";

/**
 * The Walking Street in 3D: one street, a shop on each side in turn, each shopfront its restaurant's own painted front (the same picture as its door), under the
 * sky of the moment. Scrolling walks the camera down the middle; the shop beside you is offered at the bottom of the screen; tap a shopfront to go in. Built from
 * flat pictures and simple shapes, with a few real lights, so it stays light on a laptop and any phone that can draw 3D.
 */
const HALF = 3.1, FACADE_W = 5.2, TURN = 0.4;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** the warm room seen through a doorway: bright near the ceiling light, deeper amber at the back, dark at the edges */
let room: THREE.CanvasTexture | null = null;
const roomTexture = () => {
  if (!room) {
    const c = document.createElement("canvas"); c.width = 32; c.height = 64;
    const g = c.getContext("2d")!, l = g.createLinearGradient(0, 0, 0, 64);
    l.addColorStop(0, "#ffe2a8"); l.addColorStop(0.55, "#f0a550"); l.addColorStop(1, "#8a4a1c"); g.fillStyle = l; g.fillRect(0, 0, 32, 64);
    room = new THREE.CanvasTexture(c); room.colorSpace = THREE.SRGBColorSpace;
  }
  return room;
};
/** a soft round glow (for the light that spills out of a doorway onto the pavement), made once */
let spill: THREE.CanvasTexture | null = null;
const spillTexture = () => {
  if (!spill) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!, r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    spill = new THREE.CanvasTexture(c);
  }
  return spill;
};

export interface StreetApi { progress: { current: number } }
export interface StreetSceneProps { shops: StreetShop[]; look: StreetLook; api: StreetApi; eventSource: React.RefObject<HTMLElement | null>; onEnter: (i: number) => void; onNearest: (i: number | null) => void; onReady: () => void }

function Facade({ shop, i, look, onEnter }: { shop: StreetShop; i: number; look: StreetLook; onEnter: (i: number) => void }) {
  const tex = useTexture(shop.facade);
  useEffect(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true; }, [tex]);
  useEffect(() => () => { document.body.style.cursor = ""; }, []); // entering a shop unmounts the scene without a pointer-out
  const side = i % 2 === 0 ? -1 : 1; // left of the street first
  const H = (FACADE_W * shop.facadeH) / shop.facadeW;
  const lit = shop.live > 0 || shop.open ? 1 : 0.15;
  return (
    <group position={[side * HALF, 0, shopZ(i)]} rotation={[0, -side * (Math.PI / 2 - TURN), 0]}>
      {/* the warm room behind the doorway */}
      <mesh position={[0, H * 0.46, -0.06]}><planeGeometry args={[FACADE_W * 0.92, H * 0.9]} /><meshBasicMaterial map={roomTexture()} color={new THREE.Color("#ffffff").multiplyScalar(0.3 + look.glow * 0.7 * lit)} toneMapped={false} /></mesh>
      <mesh position={[0, H / 2, 0]} onClick={(e) => { e.stopPropagation(); onEnter(i); }} onPointerOver={() => { document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}>
        <planeGeometry args={[FACADE_W, H]} />
        <meshStandardMaterial map={tex} transparent alphaTest={0.4} side={THREE.DoubleSide} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={look.glow * 0.22 * lit} />
      </mesh>
      {/* the light that spills onto the pavement from the open door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.5]}><planeGeometry args={[4.6, 3.4]} /><meshBasicMaterial map={spillTexture()} color="#ffc477" transparent opacity={look.glow * 0.55 * lit} depthWrite={false} toneMapped={false} /></mesh>
      {look.glow > 0.4 && lit > 0.5 && <pointLight position={[0, 1.6, 1.2]} intensity={look.glow * 5} distance={7} color="#ffb869" decay={2} />}
    </group>
  );
}

function StringLights({ n, look }: { n: number; look: StreetLook }) {
  const rows = Math.max(1, Math.ceil(n / 2)), per = 22, count = per * (rows + 1);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = ref.current; if (!m) return;
    const d = new THREE.Object3D(); const c = new THREE.Color(); const palette = ["#ffd27a", "#ffb25c", "#fff0b0"];
    let k = 0;
    for (let r = 0; r <= rows; r++) for (let q = 0; q < per; q++) {
      const x = lerp(-HALF, HALF, q / (per - 1)), sag = 0.55 * (1 - (x / HALF) ** 2);
      d.position.set(x, 3.7 - sag, -r * SPACING + 1.3); d.updateMatrix(); m.setMatrixAt(k, d.matrix);
      m.setColorAt(k, c.set(palette[q % 3])); k++;
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [rows]);
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><sphereGeometry args={[0.07, 8, 8]} /><meshBasicMaterial toneMapped={false} transparent opacity={0.25 + look.glow * 0.75} /></instancedMesh>;
}

function Rain({ amount }: { amount: number }) {
  const n = amount === 2 ? 1800 : 900, len = 0.42;
  const lines = useRef<THREE.LineSegments>(null);
  // each drop is a short streak: two points, one above the other
  const pos = useMemo(() => {
    const a = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 12, y = Math.random() * 9, z = -Math.random() * 30 + 6; a.set([x, y, z, x, y + len, z], i * 6); }
    return a;
  }, [n]);
  useFrame((st, dt) => {
    const g = lines.current?.geometry.attributes.position as THREE.BufferAttribute | undefined; if (!g) return;
    const cz = st.camera.position.z, fall = (amount === 2 ? 15 : 11) * Math.min(dt, 0.05);
    for (let i = 0; i < n; i++) {
      let y = g.getY(i * 2) - fall, z = g.getZ(i * 2);
      if (y < 0) y += 9;
      if (z > cz + 8) z -= 30; else if (z < cz - 24) z += 30;
      g.setY(i * 2, y); g.setY(i * 2 + 1, y + len); g.setZ(i * 2, z); g.setZ(i * 2 + 1, z);
    }
    g.needsUpdate = true;
  });
  return <lineSegments ref={lines} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><lineBasicMaterial color="#cfe3ff" transparent opacity={0.5} depthWrite={false} /></lineSegments>;
}

function Rig({ shops, api, onNearest, onReady }: { shops: StreetShop[]; api: StreetApi; onNearest: (i: number | null) => void; onReady: () => void }) {
  const { camera, gl } = useThree();
  const s = useRef({ z: START, yaw: 0, near: -2 as number | null, frames: 0, ready: false });
  const end = endZ(shops.length);
  useEffect(() => () => { delete (window as unknown as { __street?: unknown }).__street; }, []); // the renderer is not kept alive by a test hook once the street closes
  useFrame((_, dt) => {
    const st = s.current, k = 1 - Math.exp(-dt * 6);
    const want = lerp(START, end, Math.min(1, Math.max(0, api.progress.current)));
    st.z += (want - st.z) * k;
    // the shop in view: the one just ahead of the camera. The camera turns a little toward its side of the street.
    let near: number | null = null, bz = SPACING * 0.55;
    shops.forEach((_, i) => { const d = Math.abs(camAt(i) - st.z); if (d < bz) { bz = d; near = i; } });
    const wantYaw = near == null ? 0 : (near % 2 === 0 ? 1 : -1) * 0.38 * (1 - bz / (SPACING * 0.55));
    st.yaw += (wantYaw - st.yaw) * k;
    const tm = performance.now();
    camera.position.set(Math.sin(tm / 1700) * 0.04, 1.6 + Math.sin(tm / 900) * 0.012, st.z);
    camera.rotation.set(-0.03, st.yaw, 0);
    if (near !== st.near) { st.near = near; onNearest(near); }
    if (!st.ready && ++st.frames > 4) { st.ready = true; (window as unknown as { __street?: unknown }).__street = () => ({ ready: true, calls: gl.info.render.calls, triangles: gl.info.render.triangles, textures: gl.info.memory.textures }); onReady(); }
  });
  return null;
}

/** dim buildings behind the shopfronts, so the street is a street and not a stage */
function Backdrop({ n, look }: { n: number; look: StreetLook }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = Math.max(1, n + 8) * 2;
  useEffect(() => {
    const m = ref.current; if (!m) return;
    const d = new THREE.Object3D(); let k = 0;
    for (let r = 0; r < count / 2; r++) for (const side of [-1, 1]) {
      const h = 5 + ((r * 37 + (side > 0 ? 11 : 0)) % 7), w = 3.4 + ((r * 13) % 3);
      d.position.set(side * (HALF + 3.1 + w / 2), h / 2, 6 - r * 3.4); d.scale.set(w, h, 3.2); d.updateMatrix(); m.setMatrixAt(k++, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count]);
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={new THREE.Color(look.fog).multiplyScalar(0.55)} roughness={1} /></instancedMesh>;
}

function Weather({ look }: { look: StreetLook }) {
  const amb = useRef<THREE.AmbientLight>(null);
  useFrame((st) => {
    if (!look.lightning || !amb.current) return;
    const t = st.clock.elapsedTime, phase = t % 7;
    amb.current.intensity = 0.2 + (phase > 6.4 && phase < 6.5 ? 2.2 : phase > 6.55 && phase < 6.6 ? 1.2 : 0);
  });
  return (
    <>
      <ambientLight ref={amb} intensity={0.2} />
      <hemisphereLight args={[new THREE.Color(look.sky[0]), new THREE.Color(look.ground), 0.35 + look.bright * 0.9]} />
      <directionalLight position={[4, 9, 3]} intensity={look.bright * 1.1} color={look.glow > 0.5 ? "#ffcf9a" : "#ffffff"} />
    </>
  );
}

export default function StreetScene3D({ shops, look, api, eventSource, onEnter, onNearest, onReady }: StreetSceneProps) {
  const len = Math.abs(endZ(shops.length)) + 44;
  return (
    <Canvas camera={{ fov: 58, position: [0, 1.6, START], near: 0.1, far: 90 }} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} eventSource={eventSource as React.RefObject<HTMLElement>} eventPrefix="client"
      style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <color attach="background" args={[look.sky[1]]} />
      <fogExp2 attach="fog" args={[look.fog, look.fogDensity]} />
      <Weather look={look} />
      <Suspense fallback={null}>
        {/* the road and the two pavements */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -len / 2 + 12]}><planeGeometry args={[HALF * 2 + 2, len]} /><meshStandardMaterial color={look.ground} roughness={look.wet ? 0.25 : 0.92} metalness={look.wet ? 0.4 : 0} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} rotation={[-Math.PI / 2, 0, 0]} position={[sd * (HALF - 0.55), 0.01, -len / 2 + 12]}><planeGeometry args={[1.5, len]} /><meshStandardMaterial color={new THREE.Color(look.ground).offsetHSL(0, 0, 0.06)} roughness={look.wet ? 0.3 : 0.85} /></mesh>)}
        {shops.map((s, i) => <Facade key={s.themeId} shop={s} i={i} look={look} onEnter={onEnter} />)}
        <StringLights n={shops.length} look={look} />
        <Backdrop n={shops.length} look={look} />
        {look.rain > 0 && <Rain amount={look.rain} />}
        <Rig shops={shops} api={api} onNearest={onNearest} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
