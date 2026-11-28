"use client";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useMemo, useRef } from "react";
import type { KitchenTheme } from "@/lib/kitchen-themes";
import * as TX from "./textures";
import { prep } from "./materials";
import { HALL as D, hallSide, hallZ, type Layout } from "./layouts";
import { LightCone, Sparks } from "./props";
import { HallDust } from "./DinerWorld";

/**
 * The Pizza Bakery's dining hall: a long room with a black-and-white zigzag floor that points at the wood-fired oven at the far end. Rattan bells hang over
 * every table; the left wall is a wood-panelled banquette under arched Mona Lisa murals, the right wall is zigzag-patterned with arched black-framed windows
 * on to the dusk. The dishes stand on tables that alternate sides, so the camera weaves down the aisle. Every number is in metres; the hall runs along z (towards -z).
 */
const T = "/kitchen/textures/";
/** the names printed on the table cards (kept in English: they are the menu's own names) */
const DISH_NAMES: Record<string, string> = {
  "stuffed-garlic-bread": "Stuffed Garlic Bread", margherita: "Margherita", "four-cheese": "Four Cheese", "truffled-funghi": "Truffled Funghi",
  "lamb-pepp": "Lamb & Pepp", "chicken-cafreal": "Chicken Cafreal", lasagna: "Popo's Lasagna",
};

/** a rounded-top (arched) flat shape, w wide and h tall, standing on y = 0 and centred on x = 0, with the picture mapped edge to edge */
function archGeometry(w: number, h: number) {
  const r = w / 2, s = new THREE.Shape();
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath();
  const g = new THREE.ShapeGeometry(s, 28), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + r) / w, p.getY(i) / h);
  return g;
}
/** boxes and cylinders baked into one geometry (one draw call instead of many) */
function bake(parts: { g: THREE.BufferGeometry; p?: [number, number, number]; r?: [number, number, number] }[]) {
  const out = parts.map(({ g, p = [0, 0, 0], r = [0, 0, 0] }) => { const c = g.clone(); c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); return c; });
  return mergeGeometries(out)!;
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, n = 14) => new THREE.CylinderGeometry(rt, rb, h, n);
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };

function useHallMats(theme: KitchenTheme, L: number) {
  const dir = theme.door.dir;
  const tex = useTexture({ pnC: `${T}pine-c.webp`, pnN: `${T}pine-n.webp`, pnR: `${T}pine-r.webp`, brC: `${T}brick-c.webp`, brN: `${T}brick-n.webp`, brR: `${T}brick-r.webp`, mA: `${dir}/mural-a.webp`, mB: `${dir}/mural-b.webp` });
  const loaded = Object.values(tex);
  return useMemo(() => {
    const wovenAir = rep(TX.weaveTexture(), 8, 3), wovenBack = rep(TX.weaveTexture("#d3b67c", "#7c5c2c"), 2.2, 1.6), canopyTex = rep(TX.weaveTexture(), 10, 2);
    const wood = (color: string, rx = 0.9, ry = 0.9) => new THREE.MeshPhysicalMaterial({ map: prep(tex.pnC, [rx, ry], true), normalMap: prep(tex.pnN, [rx, ry], false), roughnessMap: prep(tex.pnR, [rx, ry], false), color, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.45 });
    const mural = (t: THREE.Texture) => { const m = prep(t, [1, 1], true); return new THREE.MeshStandardMaterial({ map: m, emissiveMap: m, emissive: "#ffffff", emissiveIntensity: 0.5, roughness: 0.85 }); };
    const plaster = TX.plasterTexture("#e9d9b6"), zig = TX.chevronTexture("#16171a", "#f0eadc", 512, 512, 0.18), cush = TX.chevronTexture("#17181b", "#e8e3d6", 256, 256, 0.2);
    const floor = TX.chevronTexture("#15161a", "#efe9db", 512, 256, 0.2); floor.repeat.set(5.5 / 1.375, L / 0.6875); floor.wrapS = floor.wrapT = THREE.RepeatWrapping;
    const fold = TX.foldTexture();
    return {
      floor: new THREE.MeshStandardMaterial({ map: floor, roughness: 0.34, metalness: 0.03, envMapIntensity: 1 }),
      plaster: new THREE.MeshStandardMaterial({ map: rep(plaster, L / 1.6, D.H / 1.6), roughness: 0.95 }),
      plasterEnd: new THREE.MeshStandardMaterial({ map: rep(plaster, 3.4, 2.3), roughness: 0.95 }),
      zig: new THREE.MeshStandardMaterial({ map: rep(zig, L / 1.6, (D.H - 1.1) / 1.6), roughness: 0.55, envMapIntensity: 0.8 }),
      wainscot: wood("#5d3b1e", L / 1.2, 1),
      wood: wood("#a06a3a"),
      woodDark: wood("#3b2514", 1.4, 1.4),
      ceiling: new THREE.MeshStandardMaterial({ map: prep(tex.pnC, [6, L / 0.55], true, 0), normalMap: prep(tex.pnN, [6, L / 0.55], false, 0), roughnessMap: prep(tex.pnR, [6, L / 0.55], false, 0), color: "#7d5430", roughness: 0.85, side: THREE.DoubleSide }),
      black: new THREE.MeshStandardMaterial({ color: "#17181b", roughness: 0.5, metalness: 0.25 }),
      steel: new THREE.MeshStandardMaterial({ color: "#2a2c31", roughness: 0.4, metalness: 0.85 }),
      stone: new THREE.MeshStandardMaterial({ color: "#3a3b3f", roughness: 0.65, metalness: 0.05 }),
      brick: new THREE.MeshStandardMaterial({ map: prep(tex.brC, [2.2, 1.4], true), normalMap: prep(tex.brN, [2.2, 1.4], false), roughnessMap: prep(tex.brR, [2.2, 1.4], false), color: "#d89a6c", roughness: 0.9 }),
      brickWall: new THREE.MeshStandardMaterial({ map: prep(tex.brC, [3.2, 2.6], true), normalMap: prep(tex.brN, [3.2, 2.6], false), roughnessMap: prep(tex.brR, [3.2, 2.6], false), color: "#8a5a40", roughness: 0.92 }),
      /** lamp bells: rattan with gaps, glowing from inside */
      bell: new THREE.MeshStandardMaterial({ map: wovenAir, emissiveMap: wovenAir, color: "#f1d9a2", emissive: "#ffae4a", emissiveIntensity: 0.55, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 }),
      canopy: new THREE.MeshStandardMaterial({ map: canopyTex, emissiveMap: canopyTex, color: "#f1d9a2", emissive: "#ffae4a", emissiveIntensity: 0.4, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 }),
      chairBack: new THREE.MeshStandardMaterial({ map: wovenBack, color: "#f0d7a2", alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 }),
      rope: new THREE.MeshStandardMaterial({ color: "#b99a68", roughness: 0.95 }),
      cushion: new THREE.MeshStandardMaterial({ color: "#cdb48c", roughness: 0.95 }),
      pillow: new THREE.MeshStandardMaterial({ map: cush, roughness: 0.9 }),
      pillowGrey: new THREE.MeshStandardMaterial({ color: "#8d8578", roughness: 0.95 }),
      leaf: new THREE.MeshStandardMaterial({ map: TX.leafTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }),
      muralA: mural(tex.mA), muralB: mural(tex.mB),
      dusk: new THREE.MeshBasicMaterial({ map: TX.duskTexture(), toneMapped: false, color: "#cfd6e4" }),
      fire: new THREE.MeshBasicMaterial({ map: TX.fireTexture(), toneMapped: false }),
      soft: TX.softTexture(),
      blob: new THREE.MeshBasicMaterial({ map: TX.softTexture(), color: "#000", transparent: true, opacity: 0.55, depthWrite: false }),
      fold: new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.5, alphaMap: fold, depthWrite: false, side: THREE.DoubleSide }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, L, ...loaded]);
}
type M = ReturnType<typeof useHallMats>;

/** the bell of a pendant lamp (turned on a lathe) */
const BELL = (() => new THREE.LatheGeometry([[0.035, 0.0], [0.1, -0.08], [0.2, -0.22], [0.31, -0.37], [0.4, -0.5], [0.43, -0.54]].map(([r, y]) => new THREE.Vector2(r, y)), 36))();
const ARCH_MURAL = archGeometry(1.15, 1.7), ARCH_FRAME = archGeometry(1.32, 1.8), ARCH_WIN = archGeometry(1.1, 1.9), ARCH_WIN_FRAME = archGeometry(1.24, 2.0);
const ARCH_NICHE = archGeometry(3.1, 2.55), ARCH_NICHE_IN = archGeometry(2.9, 2.45);

export default function HallWorld({ theme, fontsReady, layout, children }: { theme: KitchenTheme; fontsReady: boolean; layout: Layout; children?: React.ReactNode }) {
  const N = layout.count;
  const { XL, XR, ZN, H } = { XL: D.X_LEFT, XR: D.X_RIGHT, ZN: D.Z_NEAR, H: D.H };
  const ZF = hallZ(N - 1) - 2.6, L = ZN - ZF, ZC = (ZN + ZF) / 2, cx = (XL + XR) / 2, W = XR - XL;
  const m = useHallMats(theme, L);
  const tables = useMemo(() => Array.from({ length: N }, (_, i) => ({ z: hallZ(i), s: hallSide(i) })), [N]);

  // painted signs: the marquee over the oven and a card on every table. They are redrawn once the fonts are in.
  const signs = useMemo(() => {
    const marquee = TX.marqueeTexture({ w: 1520, h: 400, lines: [
      { text: "ದಿ ಪಿಜ್ಜಾ ಬೇಕರಿ", size: 66, font: "'Noto Sans Kannada', sans-serif", weight: "700", y: 84, color: "#f3f0e8" },
      { text: "THE PIZZA BAKERY", size: 170, font: "'Alfa Slab One', Georgia, serif", y: 206, spacing: 4, bulbs: true },
      { text: "wood-fired sourdough pizza", size: 50, font: "'Karla', Arial, sans-serif", y: 322, spacing: 8, color: "#ffd27a" },
    ] });
    const cards = theme.dishes.map((d) => TX.menuCardTexture(DISH_NAMES[d.id] ?? d.id, `₹${d.full}`, d.veg, true));
    return { marquee, cards };
  }, [fontsReady, theme.dishes]); // eslint-disable-line react-hooks/exhaustive-deps

  const lampRefs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => { lampRefs.current.forEach((g, i) => { if (g) { g.rotation.z = Math.sin(clock.elapsedTime * 0.6 + i * 1.3) * 0.012; g.rotation.x = Math.cos(clock.elapsedTime * 0.5 + i) * 0.01; } }); });

  // shapes shared by every table
  const geo = useMemo(() => ({
    chair: bake([{ g: box(0.44, 0.045, 0.44), p: [0, 0.47, 0] }]), // the rope seat
    chairFrame: bake([
      ...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => ({ g: cyl(0.014, 0.011, 0.47, 8), p: [x, 0.235, z] as [number, number, number] })),
      { g: box(0.46, 0.03, 0.03), p: [0, 0.96, -0.215] }, { g: box(0.03, 0.5, 0.03), p: [-0.215, 0.72, -0.215] }, { g: box(0.03, 0.5, 0.03), p: [0.215, 0.72, -0.215] },
      { g: box(0.44, 0.025, 0.025), p: [0, 0.45, -0.215] },
    ]),
    pedestal: bake([{ g: cyl(0.05, 0.06, 0.72, 14), p: [0, 0.36, 0] }, { g: cyl(0.3, 0.32, 0.045, 28), p: [0, 0.0225, 0] }]),
    cups: bake([{ g: cyl(0.04, 0.034, 0.08, 16), p: [0, 0.04, 0] }, { g: cyl(0.04, 0.034, 0.08, 16), p: [0.1, 0.04, 0.02] }]),
    cruet: bake([{ g: cyl(0.03, 0.036, 0.15, 14), p: [0, 0.075, 0] }, { g: cyl(0.012, 0.018, 0.06, 10), p: [0, 0.18, 0] }]),
    plant: (() => {
      const leaves: THREE.BufferGeometry[] = [];
      for (let k = 0; k < 13; k++) {
        const a = (k / 13) * Math.PI * 2 + (k % 2) * 0.3, tilt = 0.35 + ((k * 37) % 10) / 22, len = 0.7 + ((k * 53) % 10) / 16, g = new THREE.PlaneGeometry(0.2 + (k % 3) * 0.03, len);
        g.translate(0, len / 2, 0); g.rotateX(-tilt); g.rotateY(a); g.translate(Math.sin(a) * 0.04, 0.42, Math.cos(a) * 0.04); leaves.push(g);
      }
      return mergeGeometries(leaves)!;
    })(),
  }), []);

  const murals = tables.filter((t) => t.s < 0), windows = tables.filter((t) => t.s > 0);
  const planterSpots: { x: number; z: number; sc: number }[] = [];
  // plants stand where a wall has no table in front of it: the left wall at the right-side tables' z, the right wall at the left-side tables' z, and both corners at the far end
  for (const t of tables) planterSpots.push({ x: -t.s * (XR - 0.4), z: t.z, sc: 0.95 + ((Math.round(t.z * 7) % 3) * 0.1) });
  planterSpots.push({ x: XL + 0.5, z: ZF + 0.6, sc: 1.25 }, { x: XR - 0.5, z: ZF + 0.6, sc: 1.2 });

  return (
    <group>
      {/* the floor, with soft shadows under the tables */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0, ZC]} receiveShadow><planeGeometry args={[W, L]} /><primitive object={m.floor} attach="material" /></mesh>

      {/* the left wall: dark wood panelling, plaster above, a banquette under arched murals */}
      <mesh position={[XL, 0.55, ZC]} rotation-y={Math.PI / 2}><planeGeometry args={[L, 1.1]} /><primitive object={m.wainscot} attach="material" /></mesh>
      <mesh position={[XL + 0.02, 1.12, ZC]}><boxGeometry args={[0.06, 0.05, L]} /><primitive object={m.woodDark} attach="material" /></mesh>
      <mesh position={[XL, 1.1 + (H - 1.1) / 2, ZC]} rotation-y={Math.PI / 2}><planeGeometry args={[L, H - 1.1]} /><primitive object={m.plaster} attach="material" /></mesh>
      <mesh position={[XL + 0.012, H - 0.4, ZC]} rotation-y={Math.PI / 2} scale={[1, -1, 1]}><planeGeometry args={[L, 0.8]} /><primitive object={m.fold} attach="material" /></mesh>
      {murals.map((t, k) => (
        <group key={t.z} position={[XL + 0.015, 1.12, t.z]} rotation-y={Math.PI / 2}>
          <mesh geometry={ARCH_FRAME} position={[0, -0.04, 0]}><primitive object={m.woodDark} attach="material" /></mesh>
          <mesh geometry={ARCH_MURAL} position={[0, 0, 0.004]}><primitive object={k % 2 ? m.muralB : m.muralA} attach="material" /></mesh>
          <mesh position={[0, 0.9, 0.03]} rotation-x={0}><planeGeometry args={[2.6, 2.6]} /><meshBasicMaterial map={m.soft} color="#ffb25a" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
          <mesh position={[0, 1.95, 0.07]}><boxGeometry args={[0.5, 0.025, 0.05]} /><meshStandardMaterial color="#c9a24b" metalness={0.9} roughness={0.3} /></mesh>
        </group>
      ))}

      {/* the right wall: dark wood panelling, bold zigzag above, arched windows on to the dusk */}
      <mesh position={[XR, 0.55, ZC]} rotation-y={-Math.PI / 2}><planeGeometry args={[L, 1.1]} /><primitive object={m.wainscot} attach="material" /></mesh>
      <mesh position={[XR - 0.02, 1.12, ZC]}><boxGeometry args={[0.06, 0.05, L]} /><primitive object={m.woodDark} attach="material" /></mesh>
      <mesh position={[XR, 1.1 + (H - 1.1) / 2, ZC]} rotation-y={-Math.PI / 2}><planeGeometry args={[L, H - 1.1]} /><primitive object={m.zig} attach="material" /></mesh>
      <mesh position={[XR - 0.012, H - 0.4, ZC]} rotation-y={-Math.PI / 2} scale={[1, -1, 1]}><planeGeometry args={[L, 0.8]} /><primitive object={m.fold} attach="material" /></mesh>
      {windows.map((t) => (
        <group key={t.z} position={[XR - 0.02, 1.12, t.z]} rotation-y={-Math.PI / 2}>
          <mesh geometry={ARCH_WIN_FRAME} position={[0, -0.05, 0]}><primitive object={m.black} attach="material" /></mesh>
          <mesh geometry={ARCH_WIN} position={[0, 0, 0.004]}><primitive object={m.dusk} attach="material" /></mesh>
          {/* the bars of the window */}
          <mesh position={[0, 0.95, 0.012]}><boxGeometry args={[0.035, 1.9, 0.02]} /><primitive object={m.black} attach="material" /></mesh>
          {[0.55, 1.1, 1.55].map((y) => <mesh key={y} position={[0, y, 0.012]}><boxGeometry args={[1.1, 0.03, 0.02]} /><primitive object={m.black} attach="material" /></mesh>)}
          <mesh position={[0, 0.95, 0.05]}><planeGeometry args={[2.4, 2.8]} /><meshBasicMaterial map={m.soft} color="#6f93c8" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      ))}

      {/* the banquettes along the walls where a table stands: wood base, cushioned seat and back, scatter pillows */}
      {tables.map(({ z, s }, i) => (
        <group key={i} position={[s * (XR - 0.27), 0, z]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2}>
          <mesh position={[0, 0.19, 0]}><boxGeometry args={[1.8, 0.28, 0.5]} /><primitive object={m.woodDark} attach="material" /></mesh>
          <mesh position={[0, 0.41, 0.01]} receiveShadow><boxGeometry args={[1.76, 0.17, 0.48]} /><primitive object={m.cushion} attach="material" /></mesh>
          <mesh position={[0, 0.79, -0.2]} rotation-x={-0.1}><boxGeometry args={[1.76, 0.56, 0.1]} /><primitive object={m.cushion} attach="material" /></mesh>
          {[[-0.5, 0.18], [0.45, -0.14]].map(([x, r], k) => <RoundedBox key={k} args={[0.4, 0.38, 0.15]} radius={0.06} smoothness={3} position={[x, 0.69, -0.06]} rotation={[-0.2, r, 0.1]}><primitive object={k ? m.pillowGrey : m.pillow} attach="material" /></RoundedBox>)}
        </group>
      ))}

      {/* the ceiling: dark wooden slats with beams, two big rattan canopies and little downlights */}
      <mesh position={[cx, H, ZC]} rotation-x={Math.PI / 2}><planeGeometry args={[W, L]} /><primitive object={m.ceiling} attach="material" /></mesh>
      {Array.from({ length: Math.floor(L / D.SPACING) + 1 }, (_, k) => <mesh key={k} position={[cx, H - 0.08, ZN - 0.5 - D.SPACING * k]}><boxGeometry args={[W, 0.16, 0.2]} /><primitive object={m.woodDark} attach="material" /></mesh>)}
      {[hallZ(0) - 0.4, hallZ(Math.min(3, N - 1)) - 0.4].map((z) => (
        <group key={z} position={[0, H - 0.56, z]}>
          <mesh><boxGeometry args={[1.0, 0.3, 2.6]} /><primitive object={m.canopy} attach="material" /></mesh>
          <mesh position-y={0.1} rotation-x={Math.PI / 2}><planeGeometry args={[0.96, 2.5]} /><meshBasicMaterial color="#ffcc88" toneMapped={false} transparent opacity={0.16} /></mesh>
          <mesh position-y={-0.25} rotation-x={Math.PI / 2}><planeGeometry args={[1.8, 3.4]} /><meshBasicMaterial map={m.soft} color="#ffbb66" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      ))}

      {/* the entrance behind the visitor: black-framed folding glass doors, with the dusk outside */}
      <mesh position={[cx, H / 2, ZN]} rotation-y={Math.PI}><planeGeometry args={[W, H]} /><primitive object={m.plasterEnd} attach="material" /></mesh>
      <group position={[0, 0, ZN - 0.03]} rotation-y={Math.PI}>
        <mesh position={[0, 1.2, -0.02]}><planeGeometry args={[2.6, 2.4]} /><meshBasicMaterial color="#e8a85a" toneMapped={false} transparent opacity={0.9} /></mesh>
        {[-1.3, -0.65, 0, 0.65, 1.3].map((x) => <mesh key={x} position={[x, 1.2, 0]}><boxGeometry args={[0.06, 2.45, 0.08]} /><primitive object={m.black} attach="material" /></mesh>)}
        {[0.02, 0.6, 1.2, 1.8, 2.4].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[2.66, 0.05, 0.08]} /><primitive object={m.black} attach="material" /></mesh>)}
      </group>

      {/* the far wall: a brick niche with the wood-fired oven, the marquee sign, and a mural either side */}
      <mesh position={[cx, H / 2, ZF]}><planeGeometry args={[W, H]} /><primitive object={m.plasterEnd} attach="material" /></mesh>
      <mesh geometry={ARCH_NICHE} position={[0, 0, ZF + 0.012]}><primitive object={m.brickWall} attach="material" /></mesh>
      <mesh geometry={ARCH_NICHE_IN} position={[0, 0, ZF + 0.02]}><meshStandardMaterial color="#15110e" roughness={1} /></mesh>
      <group position={[0, 3.04, ZF + 0.03]}>
        <mesh position-z={-0.015}><boxGeometry args={[3.9, 1.03, 0.05]} /><primitive object={m.black} attach="material" /></mesh>
        <mesh position-z={0.012}><planeGeometry args={[3.8, 1.0]} /><meshBasicMaterial map={signs.marquee} toneMapped={false} /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[5.4, 2.2]} /><meshBasicMaterial map={m.soft} color="#ffae4a" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 2.0, 1.15, ZF + 0.02]}>
          <mesh geometry={archGeometry(0.9, 1.45)} position={[0, -0.03, 0]}><primitive object={m.woodDark} attach="material" /></mesh>
          <mesh geometry={archGeometry(0.78, 1.37)} position={[0, 0.01, 0.004]}><primitive object={s > 0 ? m.muralB : m.muralA} attach="material" /></mesh>
        </group>
      ))}
      <Oven z={ZF + 1.0} m={m} />
      <WoodPile p={[-1.7, 0, ZF + 0.55]} m={m} />
      <Peels p={[1.75, 0, ZF + 0.06]} m={m} />

      {/* a table for each dish: wooden top on a black pedestal, a menu card, cups and an oil cruet, a rope chair behind it and a rattan lamp above */}
      {tables.map(({ z, s }, i) => {
        const tx = s * D.TABLE_X, ey = layout.dish(i).yaw;
        return (
          <group key={i}>
            <mesh position={[tx, 0.003, z]} rotation-x={-Math.PI / 2}><planeGeometry args={[2.3, 2.3]} /><primitive object={m.blob} attach="material" /></mesh>
            <mesh position={[tx, D.TABLE_TOP - 0.02, z]} castShadow receiveShadow><boxGeometry args={[D.TABLE_W, 0.04, D.TABLE_D]} /><primitive object={m.wood} attach="material" /></mesh>
            <mesh position={[tx, 0, z]} geometry={geo.pedestal}><primitive object={m.black} attach="material" /></mesh>
            {/* the menu card, turned like the tray so it faces whoever is walking up */}
            <group position={[s * D.TRAY_X, D.TABLE_TOP, z]} rotation-y={ey}>
              <group position={[0.28, 0.0, 0.4]} rotation-y={-0.12}>
                <mesh position={[0, 0.085, 0]} rotation-x={-0.28} castShadow><planeGeometry args={[0.34, 0.186]} /><meshBasicMaterial map={signs.cards[i]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
                <mesh position={[0, 0.02, -0.03]} rotation-x={0.35}><boxGeometry args={[0.3, 0.04, 0.006]} /><primitive object={m.black} attach="material" /></mesh>
                <mesh position={[0, 0.006, 0]}><boxGeometry args={[0.34, 0.012, 0.07]} /><primitive object={m.black} attach="material" /></mesh>
              </group>
            </group>
            <mesh position={[tx + s * 0.4, D.TABLE_TOP, z - 0.25]} geometry={geo.cups} castShadow><meshStandardMaterial color="#f5f2ea" roughness={0.35} /></mesh>
            <mesh position={[tx + s * 0.45, D.TABLE_TOP, z - 0.05]} geometry={geo.cruet} castShadow><meshPhysicalMaterial color="#8a1d12" roughness={0.15} clearcoat={1} transparent opacity={0.92} /></mesh>
            {/* the rope chair at the far end of the table, facing the visitor's way */}
            <group position={[tx, 0, z - 0.78]}>
              <mesh geometry={geo.chairFrame}><primitive object={m.black} attach="material" /></mesh>
              <mesh geometry={geo.chair}><primitive object={m.rope} attach="material" /></mesh>
              <mesh position={[0, 0.72, -0.215]}><planeGeometry args={[0.42, 0.46]} /><primitive object={m.chairBack} attach="material" /></mesh>
            </group>
            {/* the rattan bell above the table, with a bulb inside and a soft cone of light */}
            <group position={[tx, H, z]}>
              <group ref={(e) => { lampRefs.current[i] = e; }}>
                <mesh position-y={-0.45}><cylinderGeometry args={[0.004, 0.004, 0.9, 4]} /><meshStandardMaterial color="#111" /></mesh>
                <mesh position-y={-0.9} geometry={BELL}><primitive object={m.bell} attach="material" /></mesh>
                <mesh position-y={-1.24}><sphereGeometry args={[0.07, 12, 10]} /><meshBasicMaterial color="#fff2c4" toneMapped={false} /></mesh>
                <mesh position-y={-1.46} rotation-x={Math.PI / 2}><planeGeometry args={[1.0, 1.0]} /><meshBasicMaterial map={m.soft} color="#ffbd66" transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
              </group>
              <LightCone p={[0, -1.3, 0]} h={1.2} r={0.62} color="#ffcc77" opacity={0.06} />
            </group>
          </group>
        );
      })}

      {/* plants between the tables and in the corners */}
      {planterSpots.map((p, k) => (
        <group key={k} position={[p.x, 0, p.z]} scale={p.sc}>
          <mesh position-y={0.2}><cylinderGeometry args={[0.2, 0.15, 0.4, 20]} /><primitive object={m.black} attach="material" /></mesh>
          <mesh geometry={geo.plant} rotation-y={k * 1.3}><primitive object={m.leaf} attach="material" /></mesh>
        </group>
      ))}

      <HallLights ZC={ZC} L={L} />
      <HallDust ZC={ZC} L={L} />
      {children}
    </group>
  );
}

/** the wood-fired oven: a brick dome on a stone base with a glowing mouth, a flickering fire, sparks and a flue */
function Oven({ z, m }: { z: number; m: M }) {
  const fl = useRef<THREE.PointLight>(null), flame = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, k = 0.78 + Math.sin(t * 9) * 0.1 + Math.sin(t * 5.3) * 0.08 + Math.sin(t * 13.7) * 0.05;
    if (fl.current) fl.current.intensity = 16 * k;
    if (flame.current) { flame.current.scale.set(1 + Math.sin(t * 7) * 0.06, k * 1.1, 1); (flame.current.material as THREE.MeshBasicMaterial).opacity = 0.55 + k * 0.3; }
  });
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.425, 0.15]} castShadow><boxGeometry args={[2.5, 0.85, 1.7]} /><primitive object={m.stone} attach="material" /></mesh>
      <mesh position={[0, 0.88, 0.15]}><boxGeometry args={[2.6, 0.06, 1.8]} /><primitive object={m.steel} attach="material" /></mesh>
      <mesh position={[0, 0.91, -0.05]} scale={[1.12, 0.84, 0.96]}><sphereGeometry args={[1.0, 40, 22, 0, Math.PI * 2, 0, Math.PI / 2]} /><primitive object={m.brick} attach="material" /></mesh>
      <mesh position={[0, 1.27, 0.72]}><boxGeometry args={[1.3, 0.76, 0.62]} /><primitive object={m.brick} attach="material" /></mesh>
      <mesh position={[0, 0.915, 0.72]}><boxGeometry args={[1.42, 0.05, 0.7]} /><primitive object={m.steel} attach="material" /></mesh>
      {/* the mouth */}
      <mesh geometry={archGeometry(0.92, 0.66)} position={[0, 0.96, 1.036]}><meshBasicMaterial color="#0c0907" /></mesh>
      <mesh geometry={archGeometry(0.78, 0.56)} position={[0, 0.98, 1.04]}><primitive object={m.fire} attach="material" /></mesh>
      <mesh ref={flame} position={[0, 1.18, 1.05]}><planeGeometry args={[0.55, 0.5]} /><meshBasicMaterial map={m.soft} color="#ffb040" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      <mesh position={[0, 1.25, 1.2]} rotation-x={0}><planeGeometry args={[2.6, 2.0]} /><meshBasicMaterial map={m.soft} color="#ff8a2a" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      <Sparks origin={[0, 1.15, 1.05]} width={0.5} />
      <pointLight ref={fl} position={[0, 1.3, 1.9]} intensity={14} distance={7} decay={2} color="#ff9a40" />
      {/* the flue: up from the dome, then back into the wall under the sign */}
      <mesh position={[0, 2.05, -0.05]}><cylinderGeometry args={[0.15, 0.17, 0.8, 16]} /><primitive object={m.steel} attach="material" /></mesh>
      <mesh position={[0, 1.7, -0.05]}><cylinderGeometry args={[0.26, 0.4, 0.3, 16]} /><primitive object={m.steel} attach="material" /></mesh>
      <mesh position={[0, 2.38, -0.53]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.15, 0.15, 0.96, 16]} /><primitive object={m.steel} attach="material" /></mesh>
    </group>
  );
}

/** split logs stacked in a black iron rack */
function WoodPile({ p, m }: { p: [number, number, number]; m: M }) {
  const logs = useMemo(() => {
    const parts: { g: THREE.BufferGeometry; p: [number, number, number]; r: [number, number, number] }[] = [];
    [5, 4, 3, 2].forEach((n, row) => { for (let k = 0; k < n; k++) parts.push({ g: cyl(0.075 + ((k * 7 + row) % 3) * 0.008, 0.075, 0.5, 10), p: [(k - (n - 1) / 2) * 0.17, 0.17 + row * 0.15, 0.0], r: [Math.PI / 2, 0, ((k + row) % 3) * 0.2] }); });
    return bake(parts);
  }, []);
  return (
    <group position={p}>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.0, 0.06, 0.6]} /><primitive object={m.black} attach="material" /></mesh>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.45, 0]}><boxGeometry args={[0.04, 0.9, 0.6]} /><primitive object={m.black} attach="material" /></mesh>)}
      <mesh geometry={logs}><primitive object={m.woodDark} attach="material" /></mesh>
    </group>
  );
}

/** long pizza peels leaning on the wall, and a stack of flour sacks */
function Peels({ p, m }: { p: [number, number, number]; m: M }) {
  return (
    <group position={p}>
      {[[-0.28, 0.1], [0.0, 0.07], [0.3, 0.12]].map(([x, tilt], i) => (
        <group key={i} position={[x, 0, 0.08]} rotation-x={-tilt}>
          <mesh position={[0, 1.25, 0]}><boxGeometry args={[0.035, 2.5, 0.025]} /><primitive object={m.wood} attach="material" /></mesh>
          <mesh position={[0, 2.62, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.012, 24]} /><primitive object={m.steel} attach="material" /></mesh>
        </group>
      ))}
      {[[0.0, 0.0, 0.0], [0.5, 0.0, 0.1], [0.2, 0.2, 0.05]].map(([x, y, r], i) => <mesh key={i} position={[x - 0.1, 0.15 + y, 0.45]} rotation-y={r}><boxGeometry args={[0.45, 0.28, 0.28]} /><meshStandardMaterial color="#e8e1d0" roughness={0.95} /></mesh>)}
    </group>
  );
}

function HallLights({ ZC, L }: { ZC: number; L: number }) {
  return (
    <>
      {[0.2, 0.5, 0.8].map((k) => <pointLight key={k} position={[0, 2.9, ZC + L / 2 - L * k]} intensity={7} distance={7.5} decay={2} color="#ffd9a0" />)}
    </>
  );
}
