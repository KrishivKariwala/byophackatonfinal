"use client";
import * as THREE from "three";
import { MeshReflectorMaterial } from "@react-three/drei";
import { useMemo } from "react";
import { FRONT, ROAD_HALF, streetLength } from "../geometry";
import { puddleMask } from "./utils";
import { usePbr } from "./pbr";
import type { SceneLook } from "../look";

const KERB_H = 0.16, NS_ROAD = new THREE.Vector2(1.2, 1.2), NS_WET = new THREE.Vector2(0.7, 0.7);

/** the tarmac, the lane markings, the kerbs and the pavements, from photographed surfaces; wet in the rain, with real reflections of the lights in the puddles */
export function Ground({ n, look, high }: { n: number; look: SceneLook; high: boolean }) {
  const len = streetLength(n), cz = -len / 2 + 14;
  const wet = look.sky === "rain" || look.sky === "storm";
  const road = usePbr("asphalt_03", (ROAD_HALF * 2) / 3.2, len / 3.2);
  const walk = usePbr("concrete_pavement_02", (FRONT - ROAD_HALF) / 2.4, len / 2.4);
  const mask = useMemo(() => { const m = puddleMask(11); m.repeat.set(1, len / 14); return m; }, [len]);
  const dashes = useMemo(() => { const out: number[] = []; for (let z = 12; z > -len + 12; z -= 6) out.push(z); return out; }, [len]);
  return (
    <group>
      {/* tarmac: when it rains, wet and mirror-like, so the lights and shopfronts show in it */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, cz]} receiveShadow>
        <planeGeometry args={[ROAD_HALF * 2, len]} />
        {wet && high
          ? <MeshReflectorMaterial {...road} color="#6a6d73" resolution={512} blur={[420, 90]} mixBlur={1.6} mixStrength={1.7} mirror={0.55} roughness={0.55} metalness={0.2} normalScale={NS_WET} depthScale={0.25} minDepthThreshold={0.6} maxDepthThreshold={1.6} />
          : <meshStandardMaterial {...road} color={wet ? "#6d7076" : "#b9b7b2"} roughness={wet ? 0.5 : 1} envMapIntensity={wet ? 1.6 : 0.8} normalScale={NS_ROAD} />}
      </mesh>
      {/* lane markings: a broken centre line and two edge lines, a little worn */}
      {dashes.map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, z]}><planeGeometry args={[0.13, 2.6]} /><meshStandardMaterial color="#e8e2c8" roughness={0.8} transparent opacity={wet ? 0.7 : 0.82} polygonOffset polygonOffsetFactor={-2} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * (ROAD_HALF - 0.28), 0.004, cz]}><planeGeometry args={[0.1, len]} /><meshStandardMaterial color="#d9d3b8" roughness={0.85} transparent opacity={0.6} polygonOffset polygonOffsetFactor={-2} /></mesh>)}
      {/* puddles: small dark mirrors with crisp edges, laid over the tarmac where it is wet */}
      {wet && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, cz]}>
          <planeGeometry args={[ROAD_HALF * 2, len]} />
          <meshStandardMaterial alphaMap={mask} alphaTest={0.6} color="#06090d" roughness={0.03} metalness={0.2} envMapIntensity={1.1} polygonOffset polygonOffsetFactor={-3} />
        </mesh>
      )}
      {/* kerbs and pavements, both sides */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (ROAD_HALF + 0.09), KERB_H / 2, cz]} receiveShadow castShadow><boxGeometry args={[0.18, KERB_H, len]} /><meshStandardMaterial color="#9b9892" roughness={0.9} /></mesh>
          <mesh position={[s * ((ROAD_HALF + FRONT) / 2 + 0.09), KERB_H / 2, cz]} receiveShadow>
            <boxGeometry args={[FRONT - ROAD_HALF - 0.18, KERB_H, len]} />
            <meshStandardMaterial {...walk} color={wet ? "#8c8d90" : "#cfccc6"} roughness={wet ? 0.6 : 1} envMapIntensity={wet ? 1.2 : 0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
