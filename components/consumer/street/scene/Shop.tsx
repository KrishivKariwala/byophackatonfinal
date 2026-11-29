"use client";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import type { StreetShop } from "@/lib/consumer/street";
import { FRONT, shopSide, shopZ } from "../geometry";
import type { SceneLook } from "../look";
import { artOf } from "./art";
import { glowTexture, interiorTexture, metricBox } from "./utils";
import { usePbr } from "./pbr";

const KERB_H = 0.16, PLINTH = 0.12;
export interface ShopApi { doorOpen: React.MutableRefObject<number[]>; hover: React.MutableRefObject<number> }

/**
 * One restaurant's shop in the street, built from the vendor side's own artwork: its painted shopfront (cut out to the building, at the size its door implies) with the doorway
 * left open, its two door leaves hung on hinges that swing inward, a lit room behind, the painted lights glowing, a step and a pool of warm light on the pavement.
 */
export function Shop({ shop, i, look, api, onEnter, onHover, high }: { shop: StreetShop; i: number; look: SceneLook; api: ShopApi; onEnter: (i: number) => void; onHover: (i: number | null) => void; high: boolean }) {
  const art = artOf(shop.themeId), { crop: c, ppm } = art, W = c.w / ppm, H = c.h / ppm, side = shopSide(i), z = shopZ(i);
  const d = shop.door, leaf = d.leaf, half = leaf.w / 2;
  const [facade0, left, right] = useTexture([shop.facade, `${d.dir}/door-left.webp`, `${d.dir}/door-right.webp`]);
  const facade = useMemo(() => {
    const t = facade0.clone(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.repeat.set(c.w / d.w, c.h / d.h); t.offset.set(c.x / d.w, 1 - (c.y + c.h) / d.h); t.needsUpdate = true; return t;
  }, [facade0, c, d.w, d.h]);
  useEffect(() => { for (const t of [left, right]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; } }, [left, right]);
  const glow = useMemo(() => glowTexture(), []);
  const inside = useMemo(() => interiorTexture(shop.brand, "#3a2412"), [shop.brand]);
  const plaster = usePbr("grey_plaster_02", 1, 1), stone = usePbr("concrete_pavement_02", 1, 1);
  const px = (x: number) => (x - (c.x + c.w / 2)) / ppm, py = (y: number) => (c.y + c.h - y) / ppm;
  const hingeL = px(leaf.x), hingeR = px(leaf.x + leaf.w), doorY = py(leaf.y + leaf.h), doorH = leaf.h / ppm, leafW = half / ppm, doorC = (hingeL + hingeR) / 2;
  const L = useRef<THREE.Group>(null), R = useRef<THREE.Group>(null), hot = useRef<THREE.PointLight>(null), spill = useRef<THREE.MeshBasicMaterial>(null), glows = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const lit = shop.open || shop.live > 0 ? 1 : 0.35;
  const warm = Math.max(0.25, look.lamps) * lit;
  const outer = useMemo(() => { const m = new THREE.MeshStandardMaterial({ ...plaster, color: new THREE.Color(art.wall), roughness: 0.95 }); return m; }, [plaster, art.wall]);
  const hidden = useMemo(() => new THREE.MeshBasicMaterial({ visible: false }), []);
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b2b2d", roughness: 0.9 }), []);
  // the inside faces of a box, lit from within (basic materials: they glow, the way a lit room looks from the street)
  const room = useMemo(() => {
    const k = 0.5 + warm * 0.5, m = (map: THREE.Texture | undefined, color: string) => new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, color: new THREE.Color(color).multiplyScalar(k) });
    return [m(inside, "#ffffff"), m(inside, "#ffffff"), m(undefined, "#f6dfae"), m(undefined, "#8a5b2e"), hidden, m(inside, "#ffffff")];
  }, [inside, warm, hidden]);

  useFrame((s) => {
    const open = api.doorOpen.current[i] ?? 0; // (a new search can change how many shops there are)
    const t = s.clock.elapsedTime, hv = api.hover.current === i ? 0.1 : 0, o = Math.min(1.45, open + hv) * 1.45; // radians: about 83 degrees fully open
    if (L.current) L.current.rotation.y = o; if (R.current) R.current.rotation.y = -o;
    if (hot.current) hot.current.intensity = (2.2 + open * 3.2 + (api.hover.current === i ? 1.2 : 0)) * warm * (0.96 + Math.sin(t * 7 + i) * 0.04);
    if (spill.current) spill.current.opacity = Math.min(0.9, (0.28 + open * 0.5) * (0.35 + warm * 0.9));
    glows.current.forEach((m, k) => { if (m) m.opacity = (0.25 + 0.55 * look.lamps) * lit * (0.82 + Math.sin(t * (1.7 + k * 0.6) + i) * 0.18); });
  });
  // (a drag that turns the head and ends over a shop is not a tap on it: `delta` is how far the pointer moved between press and release)
  const enter = (e: { stopPropagation: () => void; delta?: number }) => { e.stopPropagation(); if ((e.delta ?? 0) > 6) return; onEnter(i); };
  const over = () => { api.hover.current = i; document.body.style.cursor = "pointer"; onHover(i); };
  const out = () => { if (api.hover.current === i) api.hover.current = -1; document.body.style.cursor = ""; onHover(null); };
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  const depth = art.depth, ih = H - 0.12;
  const outerGeo = useMemo(() => { const g = metricBox(W, H, depth, 2.6); return g; }, [W, H, depth]);
  useEffect(() => () => outerGeo.dispose(), [outerGeo]);

  return (
    <group position={[side * FRONT, KERB_H, z]} rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      {/* the step the shop stands on */}
      <mesh position={[0, PLINTH / 2, 0.3]} receiveShadow castShadow><boxGeometry args={[W + 0.3, PLINTH, 0.6]} /><meshStandardMaterial {...stone} color="#b9b6b0" roughness={0.9} /></mesh>
      <group position={[0, PLINTH, 0]}>
        {/* the painted shopfront, cut to the building, doorway open */}
        <mesh position={[0, H / 2, 0]} onClick={enter} onPointerOver={over} onPointerOut={out} castShadow>
          <planeGeometry args={[W, H]} />
          <meshStandardMaterial map={facade} alphaTest={0.5} roughness={0.85} metalness={0} emissive="#ffffff" emissiveMap={facade} emissiveIntensity={0.1 + look.lamps * 0.5} envMapIntensity={0.7} />
        </mesh>
        {/* outer walls and roof (no front: the front is the picture) */}
        <mesh position={[0, H / 2, -depth / 2 - 0.03]} geometry={outerGeo} material={[outer, outer, roof, outer, hidden, outer]} castShadow receiveShadow />
        {/* the room behind the doorway: lit and warm */}
        <mesh position={[0, ih / 2 + 0.02, -depth / 2 - 0.2]} material={room}><boxGeometry args={[W - 0.5, ih, depth - 0.3]} /></mesh>
        <pointLight ref={hot} position={[doorC, 1.5, 1.4]} color="#ffbe78" intensity={2} distance={high ? 10 : 7} decay={2} />
        {/* the two door leaves, hung on hinges at the edges of the doorway, swinging inward */}
        <group position={[hingeL, doorY, -0.05]} ref={L}>
          <mesh position={[leafW / 2, doorH / 2, 0]} onClick={enter} onPointerOver={over} onPointerOut={out}><planeGeometry args={[leafW, doorH]} /><meshStandardMaterial map={left} side={THREE.DoubleSide} roughness={0.7} emissive="#ffffff" emissiveMap={left} emissiveIntensity={0.12} /></mesh>
        </group>
        <group position={[hingeR, doorY, -0.05]} ref={R}>
          <mesh position={[-leafW / 2, doorH / 2, 0]} onClick={enter} onPointerOver={over} onPointerOut={out}><planeGeometry args={[leafW, doorH]} /><meshStandardMaterial map={right} side={THREE.DoubleSide} roughness={0.7} emissive="#ffffff" emissiveMap={right} emissiveIntensity={0.12} /></mesh>
        </group>
        {/* the painted lights (lantern, lit windows) glow */}
        {d.glows.map((g, k) => (
          <mesh key={k} position={[px(g.x + g.w / 2), py(g.y + g.h / 2), 0.04]}>
            <planeGeometry args={[(g.w * 1.5) / ppm, (g.h * 1.5) / ppm]} />
            <meshBasicMaterial ref={(m) => { glows.current[k] = m; }} map={glow} color="#ffc477" transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* light spilling out of the door onto the step and the pavement */}
      <mesh position={[doorC, 0.012, 1.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[Math.max(3.4, leafW * 4), 3.6]} />
        <meshBasicMaterial ref={spill} map={glow} color="#ffc477" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
