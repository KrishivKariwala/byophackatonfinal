"use client";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";

/** The photographed surface sets (Poly Haven, CC0) in /public/street/tex. `usePbr` returns the three maps repeated `rx` by `ry` times. */
export const PBR = ["asphalt_03", "concrete_pavement_02", "beige_wall_001", "painted_plaster_wall", "grey_plaster_02", "brick_wall_003"] as const;
export type PbrName = (typeof PBR)[number];
const path = (n: string, k: "diff" | "nor" | "rough") => `/street/tex/${n}_${k}.jpg`;

export function usePbr(name: PbrName, rx: number, ry: number) {
  const [diff, nor, rough] = useTexture([path(name, "diff"), path(name, "nor"), path(name, "rough")]);
  return useMemo(() => {
    const mk = (t: THREE.Texture, srgb: boolean) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.anisotropy = 8; c.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; c.needsUpdate = true; return c; };
    return { map: mk(diff, true), normalMap: mk(nor, false), roughnessMap: mk(rough, false) };
  }, [diff, nor, rough, rx, ry]);
}
