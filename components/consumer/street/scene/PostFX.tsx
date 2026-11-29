"use client";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import type { SceneLook } from "../look";

/** what makes it read as a photograph: bloom on the lights and wet highlights, filmic tone mapping, a little vignette and grain */
export function PostFX({ look, high }: { look: SceneLook; high: boolean }) {
  return (
    <EffectComposer multisampling={high ? 4 : 0} enableNormalPass={false}>
      <Bloom intensity={look.bloom * (high ? 1 : 0.8)} luminanceThreshold={0.85} luminanceSmoothing={0.25} mipmapBlur radius={0.7} />
      <Vignette eskil={false} offset={0.28} darkness={0.5} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.16} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
